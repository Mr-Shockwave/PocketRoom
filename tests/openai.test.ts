import { test, expect, vi, afterEach } from "vitest";
import sharp from "sharp";
import { POST } from "../app/api/scan/route";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
async function makeRequest() {
  const form = new FormData();
  const raw = await sharp({
    create: { width: 64, height: 64, channels: 3, background: "white" },
  })
    .jpeg()
    .toBuffer();
  form.set(
    "image",
    new Blob([new Uint8Array(raw)], { type: "image/jpeg" }),
    "example.jpg",
  );
  const req = new Request("http://localhost/api/scan", {
    method: "POST",
    body: form,
  });
  req.headers.set(
    "Content-length",
    String((await req.clone().arrayBuffer()).byteLength),
  );
  return req;
}
test("server sends only a sanitized image and structured instruction via the OpenAI SDK", async () => {
  vi.stubEnv("OPENAI_API_KEY", "fake-local-test");
  vi.stubEnv("OPENAI_MODEL", "test-model");
  let body = "";
  const transport = vi.fn(async (_url: unknown, options: RequestInit) => {
    body = String(options.body);
    const text = JSON.stringify({
      items: [{ kind: "desk", label: "Table", box_2d: [200, 100, 700, 900] }],
    });
    return Response.json({
      id: "resp_test",
      object: "response",
      output: [
        {
          type: "message",
          role: "assistant",
          content: [{ type: "output_text", text, annotations: [] }],
        },
      ],
    });
  });
  vi.stubGlobal("fetch", transport);
  const res = await POST(await makeRequest());
  expect(transport).toHaveBeenCalledOnce();
  expect(res.status).toBe(200);
  expect((await res.json()).items[0].box).toEqual({
    x: 0.1,
    y: 0.2,
    w: 0.8,
    h: 0.5,
  });
  const payload = JSON.parse(body);
  expect(payload.store).toBe(false);
  expect(payload.model).toBe("test-model");
  expect(payload.input[0].content[1].image_url).toMatch(
    /^data:image\/jpeg;base64,/,
  );
  expect(payload.text.format.strict).toBe(true);
});
test("throttling is surfaced without leaking provider data", async () => {
  vi.stubEnv("OPENAI_API_KEY", "fake-local-test");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ error: { message: "private detail" } }, { status: 429 }),
    ),
  );
  const res = await POST(await makeRequest());
  expect(res.status).toBe(429);
  expect(await res.text()).not.toContain("private detail");
});

test("rejects malformed or cross-site origins before processing a photo", async () => {
  for (const origin of ["null", "https://other.example"]) {
    const req = await makeRequest();
    req.headers.set("origin", origin);
    req.headers.set("host", "localhost");
    expect((await POST(req)).status).toBe(403);
  }
});

test("does not process corrupt JPEG bytes", async () => {
  const form = new FormData();
  form.set(
    "image",
    new Blob(["not an image"], { type: "image/jpeg" }),
    "bad.jpg",
  );
  const req = new Request("http://localhost/api/scan", {
    method: "POST",
    body: form,
  });
  req.headers.set(
    "content-length",
    String((await req.clone().arrayBuffer()).byteLength),
  );
  expect((await POST(req)).status).toBe(400);
});

test("the server surfaces provider timeout without a retry", async () => {
  vi.stubEnv("OPENAI_API_KEY", "fake-local-test");
  const aborted = AbortSignal.abort();
  const timer = vi.spyOn(AbortSignal, "timeout").mockReturnValue(aborted);
  const transport = vi.fn(async () => {
    throw new DOMException("timeout", "AbortError");
  });
  vi.stubGlobal("fetch", transport);
  try {
    const response = await POST(await makeRequest());
    expect(response.status).toBe(504);
    expect(transport.mock.calls.length).toBeLessThanOrEqual(1);
  } finally {
    timer.mockRestore();
  }
});

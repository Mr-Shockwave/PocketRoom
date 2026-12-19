import "@fontsource-variable/dm-sans";
import "./style.css";
export const metadata = {
  title: "PocketRoom · My space",
  description:
    "Take your study setup with you and see what fits before you move.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

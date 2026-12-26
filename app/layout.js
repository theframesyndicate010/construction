import "./globals.css";

export const metadata = {
  title: "Buildwell Field Desk — Construction Operations",
  description: "A local-first construction operations workspace for projects, materials, billing and site transactions.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

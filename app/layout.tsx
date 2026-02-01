import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Text to AR - Generate 3D Objects in Augmented Reality",
  description: "Type a prompt, generate a 3D object with animation, and view it in AR on your phone.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

import "./globals.css";
import Nav from "@/components/Nav";
export const metadata = { title: "Perth Hiking Gear Pool", description: "Split the cost of hiking gear with people who will actually use it." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><Nav /><main>{children}</main></body></html>;
}

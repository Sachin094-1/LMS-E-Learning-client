import { Josefin_Sans, Poppins } from "next/font/google";
import { Toaster } from 'react-hot-toast';
import { Providers } from "./Provider";
import Custom from "./components/Custom";
import "./globals.css";
import { ThemeProvider } from "./utils/theme-provider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-Poppins",
});

const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-Josefin",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head suppressHydrationWarning />
      <body suppressHydrationWarning className={`${poppins.variable} ${josefin.variable} bg-white! bg-no-repeat dark:bg-linear-to-b dark:from-gray-900 dark:to-black duration-300`}>
        <ThemeProvider attribute='class' defaultTheme='system' enableSystem>
          <Providers>
              <Custom>{children}</Custom>
              <Toaster position='top-center' reverseOrder={false} />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}


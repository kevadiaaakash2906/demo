import './globals.css';

export const metadata = { title: 'VINÉRE Ledger' };
// colorScheme 'light' tells phones not to auto-darken the page when the phone is in dark mode.
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#FFFFFF', colorScheme: 'light' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}

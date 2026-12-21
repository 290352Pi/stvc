import './globals.css';

export const metadata = {
  title: 'STVC New Year Treats Mobile',
  description: 'จองเบเกอรี่เทศกาลปีใหม่ คำนวณส่วนลดและยอดชำระ',
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}

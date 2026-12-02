import "./globals.css";
import { AuthProvider } from "@/lib/auth";

export const metadata = {
  title: "Panel de servicio",
  description: "Ventas, clientes, catálogo, sucursales y personal.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

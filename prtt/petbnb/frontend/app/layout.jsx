import "./globals.css";
import PropTypes from "prop-types";
import Providers from "./providers";
import Footer from "../components/Footer";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "Petbnb — La famille idéale pour votre animal",
  description: "Trouvez l'hôte parfait pour votre animal de compagnie.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="flex flex-col min-h-screen">
        <Providers>

          <Toaster position="top-right" />

          <div className="flex-grow">
            {children}
          </div>

          <Footer />
        </Providers>
      </body>
    </html>
  );
}
RootLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
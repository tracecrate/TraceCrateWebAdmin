import SiteContentPage from "./features/content/SiteContentPage";
import SectionPage from "./features/content/SectionPage";
import ContentPage from "./features/content/ContentPage";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import ResourcePage from "./pages/ResourcePage";
import Enquiries from "./pages/Enquiries";
import { resources } from "./config/resources";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          {resources.map((r) => (
            <Route
              key={r.name}
              path={r.name}
              element={
                r.name === "faqs" ? (
                  <ResourcePage key={r.name} config={r} />
                ) : (
                  <ContentPage key={r.name} config={r} />
                )
              }
            />
          ))}
          <Route path="site-content" element={<SiteContentPage/>}/>
          <Route path="service-sections/:kind?" element={<SectionPage/>}/>
<Route path="enquiries" element={<Enquiries />} />
          <Route path="*" element={<Navigate to="/services" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  </BrowserRouter>,
);

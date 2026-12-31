import Story from "./pages/Story";
import Dashboard from "./pages/Dashboard";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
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
import "./office.css";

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
          <Route path="story" element={<Story/>}/>
          <Route path="dashboard" element={<Dashboard/>}/>
          <Route path="service-sections/:kind?" element={<SectionPage/>}/>
<Route path="enquiries" element={<Enquiries />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  </BrowserRouter>,
);

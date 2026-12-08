import { Route, Routes } from "react-router-dom";

import Landing from "@/landing/Landing";
import CoursePage from "@containers/Home/CoursePage";

// Content is fetched by the Express server before rendering and preloaded into the Redux store.
function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/:slug" element={<CoursePage />} />
    </Routes>
  );
}

export default App;

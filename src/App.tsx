/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { initFromLocalStorage } from './store/usePlanStore';
import { Layout } from './components/Layout';
import { Overview } from './pages/Overview';
import { SectionPage } from './pages/SectionPage';

export default function App() {
  useEffect(() => {
    initFromLocalStorage();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="section/:sectionId" element={<SectionPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

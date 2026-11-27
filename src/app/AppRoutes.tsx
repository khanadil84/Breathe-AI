import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import CommandCenterPage from '../pages/CommandCenterPage';
import AiAssistantPage from '../pages/AiAssistantPage';
import DailyRoutinePage from '../pages/DailyRoutinePage';
import IndoorAirGuardianPage from '../pages/IndoorAirGuardianPage';
import SustainableChoicesPage from '../pages/SustainableChoicesPage';
import ImpactCalculatorPage from '../pages/ImpactCalculatorPage';
import CommunityPage from '../pages/CommunityPage';
import FamilyProfilePage from '../pages/FamilyProfilePage';
import AlertCenterPage from '../pages/AlertCenterPage';
import SettingsPage from '../pages/SettingsPage';
import NotFoundPage from '../pages/NotFoundPage';

/**
 * Route table for all ten modules plus the 404 fallback.
 * Every module renders inside the shared application shell.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<CommandCenterPage />} />
        <Route path="/assistant" element={<AiAssistantPage />} />
        <Route path="/routine" element={<DailyRoutinePage />} />
        <Route path="/indoor-air" element={<IndoorAirGuardianPage />} />
        <Route path="/sustainability" element={<SustainableChoicesPage />} />
        <Route path="/impact" element={<ImpactCalculatorPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/profile" element={<FamilyProfilePage />} />
        <Route path="/alerts" element={<AlertCenterPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

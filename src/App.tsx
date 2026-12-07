import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import { Layout } from './components/Layout.tsx';

const HomePage = lazy(() => import('./pages/HomePage.tsx').then((m) => ({ default: m.HomePage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage.tsx').then((m) => ({ default: m.DashboardPage })));
const CountriesPage = lazy(() => import('./pages/CountriesPage.tsx').then((m) => ({ default: m.CountriesPage })));
const CountryDetailPage = lazy(() => import('./pages/CountryDetailPage.tsx').then((m) => ({ default: m.CountryDetailPage })));
const ComparePage = lazy(() => import('./pages/ComparePage.tsx').then((m) => ({ default: m.ComparePage })));
const TopicsPage = lazy(() => import('./pages/TopicsPage.tsx').then((m) => ({ default: m.TopicsPage })));
const TopicDetailPage = lazy(() => import('./pages/TopicDetailPage.tsx').then((m) => ({ default: m.TopicDetailPage })));
const ResearchPage = lazy(() => import('./pages/ResearchPage.tsx').then((m) => ({ default: m.ResearchPage })));
const CampaignsPage = lazy(() => import('./pages/CampaignsPage.tsx').then((m) => ({ default: m.CampaignsPage })));
const NewsPage = lazy(() => import('./pages/NewsPage.tsx').then((m) => ({ default: m.NewsPage })));
const EducationPage = lazy(() => import('./pages/EducationPage.tsx').then((m) => ({ default: m.EducationPage })));
const SearchPage = lazy(() => import('./pages/SearchPage.tsx').then((m) => ({ default: m.SearchPage })));
const MethodologyPage = lazy(() => import('./pages/MethodologyPage.tsx').then((m) => ({ default: m.MethodologyPage })));
const AboutLegalPage = lazy(() => import('./pages/AboutLegalPage.tsx').then((m) => ({ default: m.AboutLegalPage })));
const AuthPage = lazy(() => import('./pages/AuthPage.tsx').then((m) => ({ default: m.AuthPage })));
const AccountPage = lazy(() => import('./pages/AccountPage.tsx').then((m) => ({ default: m.AccountPage })));
const AdminPage = lazy(() => import('./pages/AdminPage.tsx').then((m) => ({ default: m.AdminPage })));

function RouteFallback() {
  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-14">
      <div className="h-32 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/countries" element={<CountriesPage />} />
              <Route path="/countries/:code" element={<CountryDetailPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/topics" element={<TopicsPage />} />
              <Route path="/topics/:slug" element={<TopicDetailPage />} />
              <Route path="/research" element={<ResearchPage />} />
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/education" element={<EducationPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/methodology" element={<MethodologyPage />} />
              <Route path="/about" element={<AboutLegalPage mode="about" />} />
              <Route path="/legal" element={<AboutLegalPage mode="legal" />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

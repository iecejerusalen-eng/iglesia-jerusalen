import React, { Suspense } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';

import { PageSkeleton } from '../components/common/Skeletons';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useSiteFeatureVisibilityStore } from '../store/useSiteFeatureVisibilityStore';

// Los layouts cargan navegación, búsqueda y herramientas globales. Mantenerlos
// fuera del bundle del router evita descargar el panel administrativo al visitar
// una página pública desde un móvil.
const AdminRoutes = lazyWithRetry(() => import('./AdminRoutes'));
const ProtectedRoute = React.lazy(() => import('../components/common/ProtectedRoute'));
const PublicLayout = lazyWithRetry(() => import('../layouts/PublicLayout'));

// --- PUBLIC PAGES ---
const Home = lazyWithRetry(() => import('../pages/public/Home'));
const Anniversary65 = lazyWithRetry(() => import('../pages/public/Anniversary65'));
const PlanYourVisit = lazyWithRetry(() => import('../pages/public/PlanYourVisit'));
const RegistrationWizard = lazyWithRetry(() => import('../features/registration/RegistrationWizard'));
const Login = lazyWithRetry(() => import('../pages/auth/Login'));
const Store = lazyWithRetry(() => import('../pages/public/Store'));
const Cart = lazyWithRetry(() => import('../pages/public/Cart'));
const Donations = lazyWithRetry(() => import('../pages/public/Donations'));
const Governance = lazyWithRetry(() => import('../pages/public/Governance'));
const AboutLearning = lazyWithRetry(() => import('../pages/public/AboutLearning'));
const Pastors = lazyWithRetry(() => import('../pages/public/Pastors'));
const About = lazyWithRetry(() => import('../pages/public/About'));
const MinistriesOverview = lazyWithRetry(() => import('../pages/public/MinistriesOverview'));
const MinistryDetail = lazyWithRetry(() => import('../pages/public/MinistryDetail'));
const MinistryPageDetail = lazyWithRetry(() => import('../pages/public/MinistryPageDetail'));
const Sermons = lazyWithRetry(() => import('../pages/public/Sermons'));
const Expositores = lazyWithRetry(() => import('../pages/public/Expositores'));
const Contact = lazyWithRetry(() => import('../pages/public/Contact'));
const Events = lazyWithRetry(() => import('../pages/public/Events'));
const Gallery2026Page = lazyWithRetry(() => import('../pages/public/Gallery2026Page'));
const ChurchAnnouncementsPage = lazyWithRetry(() => import('../pages/public/ChurchAnnouncementsPage'));
const Bulletin = lazyWithRetry(() => import('../pages/public/Bulletin'));
const PublicAgenda = lazyWithRetry(() => import('../pages/public/PublicAgenda'));
const Changelog = lazyWithRetry(() => import('../pages/public/Changelog'));
const Petitions = lazyWithRetry(() => import('../pages/public/Petitions'));
const SongsLibrary = lazyWithRetry(() => import('../pages/public/SongsLibrary'));
const ProgramsOverview = lazyWithRetry(() => import('../pages/public/ProgramsOverview'));
const BibleStudyHub = lazyWithRetry(() => import('../pages/public/BibleStudyHub'));
const ApologeticsHub = lazyWithRetry(() => import('../pages/public/ApologeticsHub'));
const ApologeticsTopic = lazyWithRetry(() => import('../pages/public/ApologeticsTopic'));
const CertificateViewer = lazyWithRetry(() => import('../pages/lms/CertificateViewer'));
const VirtualClassroomLanding = lazyWithRetry(() => import('../pages/public/VirtualClassroomLanding'));
const Presentation = lazyWithRetry(() => import('../pages/public/Presentation').then(m => ({ default: m.Presentation })));
const ProgramDetail = lazyWithRetry(() => import('../pages/public/ProgramDetail'));
const EditorialSpacePage = lazyWithRetry(() => import('../pages/public/EditorialSpacePage'));
const EditorialDocumentPage = lazyWithRetry(() => import('../pages/public/EditorialDocumentPage'));
const PublicationsHub = lazyWithRetry(() => import('../pages/public/PublicationsHub'));
const MyContributions = lazyWithRetry(() => import('../pages/public/MyContributions'));
const MyPurchases = lazyWithRetry(() => import('../pages/public/MyPurchases'));
const SundaySchool = lazyWithRetry(() => import('../pages/public/SundaySchool'));
const ReadingPlan = lazyWithRetry(() => import('../pages/public/ReadingPlan'));
const SermonDetail = lazyWithRetry(() => import('../pages/public/SermonDetail'));
const Birthdays = lazyWithRetry(() => import('../pages/public/Birthdays'));
const Bible = lazyWithRetry(() => import('../pages/public/Bible'));
const CertificateVerification = lazyWithRetry(() => import('../pages/lms/CertificateVerification').then(m => ({ default: m.CertificateVerification })));
const GamesHub = lazyWithRetry(() => import('../pages/public/GamesHub').then(m => ({ default: m.GamesHub })));
const LiveQuizRooms = lazyWithRetry(() => import('../features/live-quiz/LiveQuizRooms').then(m => ({ default: m.LiveQuizRooms })));
const Biblionario = lazyWithRetry(() => import('../pages/public/games/Biblionario').then(m => ({ default: m.Biblionario })));
const Hangman = lazyWithRetry(() => import('../pages/public/games/Hangman').then(m => ({ default: m.Hangman })));
const MemoryMatch = lazyWithRetry(() => import('../pages/public/games/MemoryMatch').then(m => ({ default: m.MemoryMatch })));
const GuessCharacter = lazyWithRetry(() => import('../pages/public/games/GuessCharacter').then(m => ({ default: m.GuessCharacter })));
const ParableCode = lazyWithRetry(() => import('../pages/public/games/ParableCode').then(m => ({ default: m.ParableCode })));
const VolunteerSchedule = lazyWithRetry(() => import('../pages/public/VolunteerSchedule'));
const MyChurch = lazyWithRetry(() => import('../pages/public/MyChurch'));
const Bookings = lazyWithRetry(() => import('../pages/public/Bookings'));
const Missions = lazyWithRetry(() => import('../pages/public/Missions'));
const MissionExplorer = lazyWithRetry(() => import('../pages/public/MissionExplorer'));
const Terms = lazyWithRetry(() => import('../pages/public/Terms').then(m => ({ default: m.Terms })));
const Privacy = lazyWithRetry(() => import('../pages/public/Privacy').then(m => ({ default: m.Privacy })));
const CrmOnboarding = lazyWithRetry(() => import('../pages/public/CrmOnboarding'));
const Podcast = lazyWithRetry(() => import('../pages/public/Podcast'));
const CommunityFeed = lazyWithRetry(() => import('../pages/public/CommunityFeed'));
const DynamicFormRenderer = lazyWithRetry(() => import('../pages/public/DynamicFormRenderer'));
const LiveStream = lazyWithRetry(() => import('../pages/public/LiveStream'));
const AppsPage = lazyWithRetry(() => import('../pages/public/AppsPage'));

// --- LMS PAGES ---
const Checkout = lazyWithRetry(() => import('../pages/public/Checkout'));
const OrderSuccess = lazyWithRetry(() => import('../pages/public/OrderSuccess'));
const StudentDashboard = lazyWithRetry(() => import('../pages/lms/StudentDashboard'));
const TeacherDashboard = lazyWithRetry(() => import('../pages/lms/TeacherDashboard'));
const LMSAcademicAdmin = lazyWithRetry(() => import('../pages/lms/LMSAcademicAdmin'));
const DirectorDashboard = lazyWithRetry(() => import('../pages/lms/DirectorDashboard'));
const CourseViewer = lazyWithRetry(() => import('../pages/lms/CourseViewer'));

// --- ADMIN PAGES ---

export default function AppRouter() {
  const visibility = useSiteFeatureVisibilityStore((state) => state.visibility);
  const visibilityLoaded = useSiteFeatureVisibilityStore((state) => state.isLoaded);
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/presentacion" element={<Presentation />} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/visita" element={<PlanYourVisit />} />
          <Route path="/login" element={<Login />} />
          <Route path="/mi-ficha" element={<RegistrationWizard />} />
          <Route path="/tienda" element={!visibilityLoaded ? <PageSkeleton /> : visibility.store ? <Store /> : <Navigate to="/" replace />} />
          <Route path="/cart" element={!visibilityLoaded ? <PageSkeleton /> : visibility.store ? <Cart /> : <Navigate to="/" replace />} />
          <Route path="/donaciones" element={<Donations />} />
          <Route path="/nosotros" element={<About />} />
          <Route path="/nosotros/origen-cuadrangular" element={<AboutLearning />} />
          <Route path="/nosotros/doctrina" element={<AboutLearning />} />
          <Route path="/nosotros/simbolos" element={<AboutLearning />} />
          <Route path="/nosotros/historia" element={<AboutLearning />} />
          <Route path="/nosotros/pastores" element={<Pastors />} />
          <Route path="/nosotros/himno" element={<AboutLearning />} />
          <Route path="/nosotros/documentos" element={<Governance />} />
          <Route path="/nosotros/documentos/:document" element={<Governance />} />
          <Route path="/ministerios" element={<MinistriesOverview />} />
          <Route path="/ministerios/:slug" element={<MinistryDetail />} />
          <Route path="/ministerios/:slug/*" element={<MinistryPageDetail />} />
          <Route path="/predicas" element={<Sermons />} />
          <Route path="/podcast" element={<Podcast />} />
          <Route path="/expositores" element={<Expositores />} />
          <Route path="/misiones" element={<Missions />} />
          <Route path="/misiones/:section" element={<MissionExplorer />} />
          <Route path="/contacto" element={<Contact />} />
          <Route path="/terminos" element={<Terms />} />
          <Route path="/privacidad" element={<Privacy />} />
          <Route path="/eventos" element={<Events />} />
          <Route path="/galeria-2026" element={<Gallery2026Page />} />
          <Route path="/aniversario-65" element={<Anniversary65 />} />
          <Route path="/anuncios" element={<ChurchAnnouncementsPage />} />
          <Route path="/boletin" element={<Bulletin />} />
          <Route path="/agenda" element={<PublicAgenda />} />
          <Route path="/novedades" element={<Changelog />} />
          <Route path="/novedades/:version" element={<Changelog />} />
          <Route path="/changelog" element={<Navigate to="/novedades" replace />} />
          <Route path="/peticiones" element={<Petitions />} />
          <Route path="/recursos/alabanzas" element={<SongsLibrary />} />
          <Route path="/recursos/alabanzas/:songSlug" element={<SongsLibrary />} />
          <Route path="/programas" element={<ProgramsOverview />} />
          <Route path="/programas/estudio-biblico" element={<BibleStudyHub />} />
          <Route path="/programas/apologetica" element={<ApologeticsHub />} />
          <Route path="/programas/apologetica/:topic" element={<ApologeticsTopic />} />
          <Route path="/programas/:id" element={<ProgramDetail />} />
          <Route path="/publicaciones" element={<PublicationsHub />} />
          <Route path="/publicaciones/:spaceSlug" element={<EditorialSpacePage />} />
          <Route path="/publicaciones/:spaceSlug/:documentId" element={<EditorialDocumentPage />} />
          <Route path="/aula-virtual" element={!visibilityLoaded ? <PageSkeleton /> : visibility.classroom ? <VirtualClassroomLanding /> : <Navigate to="/" replace />} />
          <Route path="/certificados/:id" element={<CertificateViewer />} />
          <Route path="/mis-aportes" element={<MyContributions />} />
          <Route path="/mis-compras" element={<MyPurchases />} />
          <Route path="/escuela-dominical" element={<SundaySchool />} />
          <Route path="/plan-lectura" element={<ReadingPlan />} />
          <Route path="/predicas/:id" element={<SermonDetail />} />
          <Route path="/cumpleanos" element={<Birthdays />} />
          <Route path="/recursos/biblia" element={<Bible />} />
          <Route path="/recursos/juegos" element={<GamesHub />} />
          <Route path="/recursos/juegos/partida-en-vivo" element={<LiveQuizRooms />} />
          <Route path="/recursos/juegos/quien-quiere-ser-biblionario" element={<Biblionario />} />
          <Route path="/recursos/juegos/reto-de-letras-biblicas" element={<Hangman />} />
          <Route path="/recursos/juegos/ahorcado-biblico" element={<Navigate to="/recursos/juegos/reto-de-letras-biblicas" replace />} />
          <Route path="/recursos/juegos/memorama-biblico" element={<MemoryMatch />} />
          <Route path="/recursos/juegos/descubre-el-personaje" element={<GuessCharacter />} />
          <Route path="/recursos/juegos/el-codigo-de-las-parabolas" element={<ParableCode />} />
          <Route path="/mi-horario" element={<VolunteerSchedule />} />
          <Route path="/mi-iglesia" element={<MyChurch />} />
          <Route path="/reservas" element={<Bookings />} />
          <Route path="/comunidad" element={<CommunityFeed />} />
          <Route path="/comunidad/culto-en-vivo" element={<LiveStream />} />
          <Route path="/en-vivo" element={<LiveStream />} />
          <Route path="/apps" element={<AppsPage />} />
          <Route path="/formularios/:formId" element={<DynamicFormRenderer />} />
          <Route path="/cert-verify/:hash" element={<CertificateVerification />} />
        </Route>
        
        {/* Hidden Public Route */}
        <Route path="/registro-miembro/ingreso" element={<CrmOnboarding />} />

        {/* LMS Dashboards (Public Layout but protected) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<PublicLayout />}>
            <Route path="/lms/estudiante" element={<StudentDashboard />} />
            <Route path="/lms/docente" element={<TeacherDashboard />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success" element={<OrderSuccess />} />
          </Route>
          <Route path="/lms/curso/:id" element={<CourseViewer />} />
        </Route>

        <Route element={<ProtectedRoute module="programs" />}>
          <Route element={<PublicLayout />}>
            <Route path="/lms/admin" element={<LMSAcademicAdmin />} />
          </Route>
          

        </Route>

        <Route element={<ProtectedRoute module="lms_director" />}>
          <Route element={<PublicLayout />}>
            <Route path="/lms/director" element={<DirectorDashboard />} />
          </Route>
        </Route>

        <Route path="/admin/*" element={<AdminRoutes />} />
      </Routes>
    </Suspense>
  );
}

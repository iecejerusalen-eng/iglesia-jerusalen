import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const AdminLayout = lazyWithRetry(() => import('../layouts/AdminLayout'));
const Agenda = lazyWithRetry(() => import('../pages/admin/Agenda'));
const PodcastManager = lazyWithRetry(() => import('../pages/admin/PodcastManager'));
const LiveServiceControl = lazyWithRetry(() => import('../pages/admin/LiveServiceControl'));
const FamiliesManager = lazyWithRetry(() => import('../pages/admin/FamiliesManager'));
const ChildCheckInKiosk = lazyWithRetry(() => import('../pages/admin/ChildCheckInKiosk'));
const FormBuilderManager = lazyWithRetry(() => import('../pages/admin/FormBuilderManager'));
const PredictiveEngagementDashboard = lazyWithRetry(() => import('../pages/admin/PredictiveEngagementDashboard'));
const CampusManager = lazyWithRetry(() => import('../pages/admin/CampusManager'));
const CrmPipelineManager = lazyWithRetry(() => import('../pages/admin/CrmPipelineManager'));
const WorkflowsManager = lazyWithRetry(() => import('../pages/admin/WorkflowsManager'));
const CampaignsManager = lazyWithRetry(() => import('../pages/admin/CampaignsManager'));
const GroupsManager = lazyWithRetry(() => import('../pages/admin/GroupsManager'));
const QRCheckInKiosk = lazyWithRetry(() => import('../features/checkin/components/QRCheckInKiosk'));
const DashboardHome = lazyWithRetry(() => import('../pages/admin/DashboardHome'));
const SermonsManager = lazyWithRetry(() => import('../pages/admin/SermonsManager'));
const SpeakersManager = lazyWithRetry(() => import('../pages/admin/SpeakersManager'));
const FinanceDashboard = lazyWithRetry(() => import('../pages/admin/FinanceDashboard'));
const StoreManager = lazyWithRetry(() => import('../pages/admin/StoreManager'));
const PointOfSaleManager = lazyWithRetry(() => import('../pages/admin/PointOfSaleManager'));
const StoreSettings = lazyWithRetry(() => import('../pages/admin/StoreSettings'));
const OrdersManager = lazyWithRetry(() => import('../pages/admin/OrdersManager'));
const MinistryManager = lazyWithRetry(() => import('../pages/admin/MinistryManager'));
const MinistryDashboard = lazyWithRetry(() => import('../pages/admin/MinistryDashboard'));
const MissionsManager = lazyWithRetry(() => import('../pages/admin/MissionsManager'));
const VolunteersManager = lazyWithRetry(() => import('../pages/admin/VolunteersManager'));
const BookingManager = lazyWithRetry(() => import('../pages/admin/BookingManager'));
const CredentialsVault = lazyWithRetry(() => import('../pages/admin/CredentialsVault'));
const LogosManager = lazyWithRetry(() => import('../pages/admin/LogosManager'));
const UsersManager = lazyWithRetry(() => import('../pages/admin/UsersManager'));
const SettingsManager = lazyWithRetry(() => import('../pages/admin/SettingsManager'));
const AdminSettings = lazyWithRetry(() => import('../pages/admin/Settings/AdminSettings'));
const MembersManager = lazyWithRetry(() => import('../pages/admin/MembersManager'));
const EventsManager = lazyWithRetry(() => import('../pages/admin/EventsManager'));
const ChurchAnnouncementsManager = lazyWithRetry(() => import('../pages/admin/ChurchAnnouncementsManager'));
const StrategicMap = lazyWithRetry(() => import('../pages/admin/StrategicMap'));
const StrategyCenter = lazyWithRetry(() => import('../pages/admin/StrategyCenter'));
const LearningEditor = lazyWithRetry(() => import('../features/about/LearningEditor'));
const PageEditor = lazyWithRetry(() => import('../pages/admin/PageEditor'));
const AnalyticsDashboard = lazyWithRetry(() => import('../pages/admin/AnalyticsDashboard'));
const NotificationsManager = lazyWithRetry(() => import('../pages/admin/NotificationsManager'));
const PetitionsManager = lazyWithRetry(() => import('../pages/admin/PetitionsManager'));
const SongsManager = lazyWithRetry(() => import('../pages/admin/SongsManager'));
const LMSManager = lazyWithRetry(() => import('../pages/admin/LMSManager'));
const LMSLandingEditor = lazyWithRetry(() => import('../pages/admin/LMSLandingEditor'));
const LMSAnalyticsDashboard = lazyWithRetry(() => import('../pages/admin/LMSAnalyticsDashboard'));
const CourseBuilder = lazyWithRetry(() => import('../pages/admin/CourseBuilder'));
const LMSCourseSettings = lazyWithRetry(() => import('../pages/admin/LMSCourseSettings'));
const LMSGradebook = lazyWithRetry(() => import('../pages/admin/LMSGradebook'));
const ChatManager = lazyWithRetry(() => import('../pages/admin/ChatManager'));
const OpenResourcesManager = lazyWithRetry(() => import('../pages/admin/OpenResourcesManager'));
const ComponentStylesManager = lazyWithRetry(() => import('../pages/admin/ComponentStylesManager'));
const ComponentLibrary = lazyWithRetry(() => import('../pages/admin/ComponentLibrary'));
const OpenResourceBuilder = lazyWithRetry(() => import('../pages/admin/OpenResourceBuilder'));
const StudyProgramsManager = lazyWithRetry(() => import('../pages/admin/StudyProgramsManager'));
const StudyProgramBuilder = lazyWithRetry(() => import('../pages/admin/StudyProgramBuilder'));
const EditorialManager = lazyWithRetry(() => import('../pages/admin/EditorialManager'));
const EditorialWorkspace = lazyWithRetry(() => import('../pages/admin/EditorialWorkspace'));
const PluginManager = lazyWithRetry(() => import('../pages/admin/PluginManager'));
const MenuManager = lazyWithRetry(() => import('../pages/admin/MenuManager'));
const ProductionBoard = lazyWithRetry(() => import('../pages/admin/ProductionBoard'));
const ProPresenterManager = lazyWithRetry(() => import('../pages/admin/ProPresenterManager'));
const HolyricsConnectionManager = lazyWithRetry(() => import('../pages/admin/HolyricsConnectionManager'));
const MediaVault = lazyWithRetry(() => import('../pages/admin/MediaVault'));
const InventoryManager = lazyWithRetry(() => import('../pages/admin/InventoryManager'));
const BudgetsRepairsManager = lazyWithRetry(() => import('../pages/admin/BudgetsRepairsManager'));
const AnimationCatalog = lazyWithRetry(() => import('../pages/admin/AnimationCatalog'));
const PresentationEditor = lazyWithRetry(() => import('../pages/admin/PresentationEditor').then(m => ({ default: m.PresentationEditor })));
const GamesManager = lazyWithRetry(() => import('../pages/admin/GamesManager').then(m => ({ default: m.GamesManager })));
const BiblionarioEditor = lazyWithRetry(() => import('../pages/admin/games/BiblionarioEditor').then(m => ({ default: m.BiblionarioEditor })));
const HangmanEditor = lazyWithRetry(() => import('../pages/admin/games/HangmanEditor').then(m => ({ default: m.HangmanEditor })));
const MemoryEditor = lazyWithRetry(() => import('../pages/admin/games/MemoryEditor').then(m => ({ default: m.MemoryEditor })));
const GuessCharacterEditor = lazyWithRetry(() => import('../pages/admin/games/GuessCharacterEditor').then(m => ({ default: m.GuessCharacterEditor })));
const AudioLibrary = lazyWithRetry(() => import('../pages/admin/games/AudioLibrary').then(m => ({ default: m.AudioLibrary })));
const DesignCatalog = lazyWithRetry(() => import('../pages/admin/DesignCatalog'));
const CertificatesManager = lazyWithRetry(() => import('../pages/admin/CertificatesManager'));
const CrmSubmissions = lazyWithRetry(() => import('../pages/admin/CrmSubmissions'));
const ContentHub = lazyWithRetry(() => import('../pages/admin/ContentHub'));
const ContactInbox = lazyWithRetry(() => import('../pages/admin/ContactInbox'));
const CommunicationCenter = lazyWithRetry(() => import('../pages/admin/CommunicationCenter'));
const AuditLogViewer = lazyWithRetry(() => import('../pages/admin/AuditLogViewer'));
const SchedulesManager = lazyWithRetry(() => import('../pages/admin/SchedulesManager'));
const WorshipPlanner = lazyWithRetry(() => import('../pages/admin/WorshipPlanner'));
const DiscipleshipManager = lazyWithRetry(() => import('../pages/admin/DiscipleshipManager'));
const AdminNotFound = lazyWithRetry(() => import('../pages/admin/AdminNotFound'));
const IdeasBoard = lazyWithRetry(() => import('../pages/admin/IdeasBoard'));
const NewIdeaPage = lazyWithRetry(() => import('../pages/admin/IdeasBoard').then((module) => ({ default: module.NewIdeaPage })));
const IdeaDetailPage = lazyWithRetry(() => import('../pages/admin/IdeasBoard').then((module) => ({ default: module.IdeaDetailPage })));
const ChangelogManager = lazyWithRetry(() => import('../pages/admin/ChangelogManager'));
const AppsHub = lazyWithRetry(() => import('../pages/admin/AppsHub'));
const BulletinManager = lazyWithRetry(() => import('../pages/admin/BulletinManager'));
const MyMinistryBudget = lazyWithRetry(() => import('../pages/admin/MinistryBudgets').then((module) => ({ default: module.MyMinistryBudget })));
const MinistryBudgetsAdmin = lazyWithRetry(() => import('../pages/admin/MinistryBudgets').then((module) => ({ default: module.MinistryBudgetsAdmin })));

export default function AdminRoutes() {
  return (
    <Routes>
        <Route element={<ProtectedRoute module="dashboard" />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="apps" element={<AppsHub />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute module="programs" />}>
          <Route element={<AdminLayout />}>
            <Route path="lms/course/settings/:id" element={<LMSCourseSettings />} />
            <Route path="lms/course/:id" element={<CourseBuilder />} />
            <Route path="lms/gradebook/:id" element={<LMSGradebook />} />
          </Route>
        </Route>
        {/* Protected Admin Modules */}
        <Route element={<ProtectedRoute module="production" />}><Route element={<AdminLayout />}><Route path="produccion" element={<ProductionBoard />} /></Route></Route>
        <Route element={<ProtectedRoute module="propresenter" />}><Route element={<AdminLayout />}><Route path="propresenter" element={<ProPresenterManager />} /></Route></Route>
          <Route element={<ProtectedRoute module="production" />}><Route element={<AdminLayout />}><Route path="holyrics" element={<HolyricsConnectionManager />} /></Route></Route>
          <Route element={<ProtectedRoute module="production" />}><Route element={<AdminLayout />}><Route path="culto-en-vivo" element={<LiveServiceControl />} /></Route></Route>
        <Route element={<ProtectedRoute module="media_vault" />}><Route element={<AdminLayout />}><Route path="media-vault" element={<MediaVault />} /></Route></Route>
        <Route element={<ProtectedRoute module="ministries" />}><Route element={<AdminLayout />}>
          <Route path="ministerios" element={<MinistryManager />} />
          <Route path="ministerios/:id" element={<MinistryDashboard />} />
        </Route></Route>
        <Route element={<ProtectedRoute module="logos" />}><Route element={<AdminLayout />}><Route path="logos" element={<LogosManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="events" />}><Route element={<AdminLayout />}><Route path="eventos" element={<EventsManager />} /><Route path="horarios" element={<SchedulesManager />} /><Route path="tiempo-de-culto" element={<WorshipPlanner />} /><Route path="agenda" element={<Agenda />} /></Route></Route>
        <Route element={<ProtectedRoute module="missions" />}><Route element={<AdminLayout />}><Route path="misiones" element={<MissionsManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="volunteering" />}><Route element={<AdminLayout />}><Route path="voluntariado" element={<VolunteersManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="bookings" />}><Route element={<AdminLayout />}><Route path="reservas" element={<BookingManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="credentials_vault" />}><Route element={<AdminLayout />}><Route path="boveda-credenciales" element={<CredentialsVault />} /></Route></Route>
        <Route element={<ProtectedRoute module="members" />}><Route element={<AdminLayout />}>
          <Route path="miembros" element={<MembersManager />} />
          <Route path="solicitudes" element={<CrmSubmissions />} />
        </Route></Route>
        <Route element={<ProtectedRoute module="crm_pipeline" />}><Route element={<AdminLayout />}><Route path="crm-pipeline" element={<CrmPipelineManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="workflows_automations" />}><Route element={<AdminLayout />}><Route path="automatizaciones" element={<WorkflowsManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="mass_campaigns" />}><Route element={<AdminLayout />}><Route path="campanas" element={<CampaignsManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="small_groups_admin" />}><Route element={<AdminLayout />}><Route path="grupos" element={<GroupsManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="checkin_kiosk_admin" />}><Route element={<AdminLayout />}><Route path="checkin-kiosk" element={<QRCheckInKiosk />} /></Route></Route>
        <Route element={<ProtectedRoute module="certificates" />}><Route element={<AdminLayout />}><Route path="certificados" element={<CertificatesManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="map" />}><Route element={<AdminLayout />}><Route path="mapa-estrategico" element={<StrategicMap />} /></Route></Route>
        <Route element={<ProtectedRoute module="strategy" />}><Route element={<AdminLayout />}><Route path="estrategia" element={<StrategyCenter />} /></Route></Route>
        <Route element={<ProtectedRoute module="notifications" />}><Route element={<AdminLayout />}><Route path="notificaciones" element={<NotificationsManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="chat" />}><Route element={<AdminLayout />}><Route path="comunicaciones" element={<CommunicationCenter />} /></Route></Route>
        <Route element={<ProtectedRoute module="sermons" />}><Route element={<AdminLayout />}><Route path="sermones" element={<SermonsManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="podcast" />}><Route element={<AdminLayout />}><Route path="podcast" element={<PodcastManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="families" />}><Route element={<AdminLayout />}><Route path="familias" element={<FamiliesManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="child_checkin" />}><Route element={<AdminLayout />}><Route path="checkin-infantil" element={<ChildCheckInKiosk />} /></Route></Route>
        <Route element={<ProtectedRoute module="form_builder" />}><Route element={<AdminLayout />}><Route path="formularios" element={<FormBuilderManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="pastoral_health" />}><Route element={<AdminLayout />}><Route path="salud-pastoral" element={<PredictiveEngagementDashboard />} /></Route></Route>
        <Route element={<ProtectedRoute module="campuses" />}><Route element={<AdminLayout />}><Route path="sedes" element={<CampusManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="speakers" />}><Route element={<AdminLayout />}>
          <Route path="pastores" element={<SpeakersManager />} />
          <Route path="liderazgo" element={<Navigate to="/admin/pastores" replace />} />
        </Route></Route>
        <Route element={<ProtectedRoute module="songs" />}><Route element={<AdminLayout />}><Route path="alabanzas" element={<SongsManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="programs" />}>
          <Route element={<AdminLayout />}>
            <Route path="lms" element={<LMSManager />} />
            <Route path="lms/landing-editor" element={<LMSLandingEditor />} />
            <Route path="lms/analytics" element={<LMSAnalyticsDashboard />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="lms_enrollments" />}><Route element={<AdminLayout />}><Route path="lms/matriculas" element={<LMSManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="games" />}><Route element={<AdminLayout />}>
          <Route path="juegos" element={<GamesManager />} />
          <Route path="juegos/quien-quiere-ser-biblionario" element={<BiblionarioEditor />} />
          <Route path="juegos/ahorcado-biblico" element={<HangmanEditor />} />
          <Route path="juegos/memorama-biblico" element={<MemoryEditor />} />
          <Route path="juegos/descubre-el-personaje" element={<GuessCharacterEditor />} />
        </Route></Route>
        <Route element={<ProtectedRoute module="audio_library" />}><Route element={<AdminLayout />}><Route path="juegos/audio-library" element={<AudioLibrary />} /></Route></Route>
        <Route element={<ProtectedRoute module="study_programs" />}>
          <Route element={<AdminLayout />}>
            <Route path="programas" element={<StudyProgramsManager />} />
            <Route path="programas/:id" element={<StudyProgramBuilder />} />
            <Route path="discipulado" element={<DiscipleshipManager />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="settings" />}>
          <Route element={<AdminLayout />}>
            <Route path="changelog" element={<ChangelogManager />} />
            <Route path="changelog/nueva" element={<ChangelogManager />} />
            <Route path="changelog/:id" element={<ChangelogManager />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="editorial" />}>
          <Route element={<AdminLayout />}>
            <Route path="publicaciones" element={<EditorialManager />} />
            <Route path="publicaciones/:id" element={<EditorialWorkspace />} />
            <Route path="anuncios" element={<ChurchAnnouncementsManager />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="open_resources" />}>
          <Route element={<AdminLayout />}>
            <Route path="recursos-abiertos" element={<OpenResourcesManager />} />
            <Route path="recursos-abiertos/:id" element={<OpenResourceBuilder />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="presentation_editor" />}><Route element={<AdminLayout />}><Route path="presentacion" element={<PresentationEditor />} /></Route></Route>
        <Route element={<ProtectedRoute module="design" />}><Route element={<AdminLayout />}><Route path="diseno" element={<DesignCatalog />} /></Route></Route>
        <Route element={<ProtectedRoute module="animations" />}><Route element={<AdminLayout />}><Route path="animaciones" element={<AnimationCatalog />} /></Route></Route>
        <Route element={<ProtectedRoute module="pages" />}><Route element={<AdminLayout />}><Route path="contenido" element={<ContentHub />} /><Route path="paginas" element={<PageEditor />} /><Route path="paginas/lecturas" element={<LearningEditor />} /></Route></Route>
        <Route element={<ProtectedRoute module="analytics" />}><Route element={<AdminLayout />}><Route path="analisis" element={<AnalyticsDashboard />} /></Route></Route>
        <Route element={<ProtectedRoute />}><Route element={<AdminLayout />}><Route path="finanzas" element={<FinanceDashboard />} /><Route path="finanzas/donaciones" element={<Navigate to="/admin/finanzas" replace />} /></Route></Route>
        <Route element={<ProtectedRoute module="products" />}>
          <Route element={<AdminLayout />}>
            <Route path="productos" element={<StoreManager />} />
            <Route path="pos" element={<PointOfSaleManager />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="orders" />}><Route element={<AdminLayout />}><Route path="ordenes" element={<OrdersManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="store_settings" />}><Route element={<AdminLayout />}><Route path="pagos-envios" element={<StoreSettings />} /></Route></Route>
        <Route element={<ProtectedRoute module="settings" />}>
          <Route element={<AdminLayout />}>
            <Route path="configuracion" element={<SettingsManager />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="plugins" />}><Route element={<AdminLayout />}><Route path="extensiones" element={<PluginManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="appearance" />}>
          <Route element={<AdminLayout />}>
            <Route path="apariencia" element={<AdminSettings />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute module="menu_manager" />}><Route element={<AdminLayout />}><Route path="apariencia/menu" element={<MenuManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="components" />}><Route element={<AdminLayout />}><Route path="componentes" element={<ComponentLibrary />} /></Route></Route>
        <Route element={<ProtectedRoute module="button_studio" />}><Route element={<AdminLayout />}><Route path="estilos" element={<Navigate to="/admin/apariencia/botones" replace />} /><Route path="apariencia/botones" element={<ComponentStylesManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="users" />}><Route element={<AdminLayout />}><Route path="usuarios" element={<UsersManager />} /><Route path="actividad" element={<AuditLogViewer />} /></Route></Route>
        <Route element={<ProtectedRoute module="petitions" />}><Route element={<AdminLayout />}><Route path="peticiones" element={<PetitionsManager />} /></Route></Route>
        <Route element={<ProtectedRoute allowedRoles={['admin', 'pastor', 'leader']} />}><Route element={<AdminLayout />}><Route path="ideas" element={<IdeasBoard />} /><Route path="ideas/nueva" element={<NewIdeaPage />} /><Route path="ideas/:id" element={<IdeaDetailPage />} /></Route></Route>
        <Route element={<ProtectedRoute allowedRoles={['admin', 'pastor', 'secretary', 'secretaria']} />}><Route element={<AdminLayout />}><Route path="boletin" element={<BulletinManager />} /></Route></Route>
        <Route element={<ProtectedRoute allowedRoles={['leader', 'admin', 'pastor']} />}><Route element={<AdminLayout />}><Route path="mi-presupuesto" element={<MyMinistryBudget />} /></Route></Route>
        <Route element={<ProtectedRoute allowedRoles={['admin', 'pastor']} />}><Route element={<AdminLayout />}><Route path="finanzas/ministerios" element={<MinistryBudgetsAdmin />} /></Route></Route>
        <Route element={<ProtectedRoute module="chat" />}><Route element={<AdminLayout />}><Route path="chat" element={<ChatManager />} /><Route path="buzon" element={<ContactInbox />} /></Route></Route>
        <Route element={<ProtectedRoute module="inventory" />}><Route element={<AdminLayout />}><Route path="inventario" element={<InventoryManager />} /></Route></Route>
        <Route element={<ProtectedRoute module="budgets_repairs" />}><Route element={<AdminLayout />}><Route path="presupuestos-arreglos" element={<BudgetsRepairsManager />} /></Route></Route>
        <Route element={<ProtectedRoute />}><Route element={<AdminLayout />}><Route path="*" element={<AdminNotFound />} /></Route></Route>

    </Routes>
  );
}

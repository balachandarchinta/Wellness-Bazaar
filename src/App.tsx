import { useEffect, useMemo, useState } from 'react';
import type { AssessmentProgressStatus } from './components/conversation/CuratorSidebar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getAppConfig } from './config/env';
import { PRIMARY_NAV_ITEMS } from './data/navigation';
import { useAnalysis } from './hooks/useAnalysis';
import { useAssessment } from './hooks/useAssessment';
import { useCatalogue } from './hooks/useCatalogue';
import { useComparison } from './hooks/useComparison';
import { useCustomisation } from './hooks/useCustomisation';
import { useQuotation } from './hooks/useQuotation';
import { useRecommendations } from './hooks/useRecommendations';
import { useScenarios } from './hooks/useScenarios';
import { useSegmentation } from './hooks/useSegmentation';
import { useTemplates } from './hooks/useTemplates';
import { AppLayout, type AppView } from './layouts/AppLayout';
import { AnalysisPage } from './pages/AnalysisPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { CataloguePage } from './pages/CataloguePage';
import { ComparisonPage } from './pages/ComparisonPage';
import { CuratorPage } from './pages/CuratorPage';
import { CustomisationPage } from './pages/CustomisationPage';
import { HomePage } from './pages/HomePage';
import { QuotationPage } from './pages/QuotationPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { ScenariosPage } from './pages/ScenariosPage';
import { SegmentationPage } from './pages/SegmentationPage';
import { TemplatesPage } from './pages/TemplatesPage';

export function App() {
  const config = getAppConfig();
  const [activeView, setActiveView] = useState<AppView>('welcome');
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);
  const assessment = useAssessment();
  const analysis = useAnalysis(assessment.data, assessment.isConfirmed);
  const scenarios = useScenarios();
  const catalogue = useCatalogue();
  const templates = useTemplates();
  const recommendations = useRecommendations(
    assessment.data,
    analysis.profile,
    assessment.isConfirmed,
    analysis.isProfileConfirmed,
  );
  const comparison = useComparison(recommendations.result);
  const preferredRecommendation = useMemo(() => {
    if (!recommendations.result || !comparison.preferredTemplateId) {
      return null;
    }
    return (
      recommendations.result.recommendations.find(
        (item) => item.templateId === comparison.preferredTemplateId,
      ) ?? null
    );
  }, [recommendations.result, comparison.preferredTemplateId]);
  const customisation = useCustomisation(
    preferredRecommendation,
    assessment.data,
    recommendations.result?.contextFingerprint ?? null,
  );
  const segmentation = useSegmentation(
    preferredRecommendation,
    customisation.customisedState,
    customisation.baselinePricing,
    customisation.customisedPricing,
  );
  const quotation = useQuotation(
    assessment.data,
    preferredRecommendation,
    customisation.customisedState,
    customisation.customisedPricing,
    segmentation.state,
    segmentation.consolidated,
  );

  useEffect(() => {
    if (
      activeView === 'curator' ||
      activeView === 'assessment' ||
      activeView === 'analysis' ||
      activeView === 'scenarios' ||
      activeView === 'catalogue' ||
      activeView === 'templates' ||
      activeView === 'recommendations' ||
      activeView === 'comparison' ||
      activeView === 'customisation' ||
      activeView === 'segmentation' ||
      activeView === 'quotation'
    ) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.getElementById('main-content')?.focus({ preventScroll: true });
      return;
    }

    if (!pendingSectionId) {
      return;
    }

    const section = document.getElementById(pendingSectionId);
    if (section && typeof section.scrollIntoView === 'function') {
      section.scrollIntoView();
    }
    setPendingSectionId(null);
  }, [activeView, pendingSectionId]);

  const handleStartCurating = () => {
    setActiveView('curator');
  };

  const handleStartAssessment = () => {
    setActiveView('assessment');
  };

  const handleOpenAnalysis = () => {
    if (!assessment.isConfirmed) {
      setActiveView('assessment');
      return;
    }
    setActiveView('analysis');
  };

  const handleOpenScenarios = () => {
    if (!assessment.isConfirmed || !analysis.isProfileConfirmed) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    setActiveView('scenarios');
  };

  const handleOpenCatalogue = () => {
    if (!assessment.isConfirmed || !analysis.isProfileConfirmed || !analysis.profile) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    setActiveView('catalogue');
  };

  const handleOpenTemplates = () => {
    if (!assessment.isConfirmed || !analysis.isProfileConfirmed || !analysis.profile) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    setActiveView('templates');
  };

  const handleOpenRecommendations = () => {
    if (!assessment.isConfirmed || !analysis.isProfileConfirmed || !analysis.profile) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    setActiveView('recommendations');
  };

  const handleOpenComparison = () => {
    if (
      !assessment.isConfirmed ||
      !analysis.isProfileConfirmed ||
      !analysis.profile ||
      !recommendations.result
    ) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    setActiveView('comparison');
  };

  const handleOpenCustomisation = () => {
    if (
      !assessment.isConfirmed ||
      !analysis.isProfileConfirmed ||
      !analysis.profile ||
      !recommendations.result
    ) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    setActiveView('customisation');
  };

  const handleOpenSegmentation = () => {
    if (
      !assessment.isConfirmed ||
      !analysis.isProfileConfirmed ||
      !analysis.profile ||
      !recommendations.result
    ) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    setActiveView('segmentation');
  };

  const handleGenerateQuotationFromPhase10 = () => {
    if (
      !assessment.isConfirmed ||
      !analysis.isProfileConfirmed ||
      !analysis.profile ||
      !recommendations.result
    ) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    if (!quotation.latestVersion) {
      quotation.generateQuotation('phase10_customised');
    } else {
      quotation.requestSourceMode('phase10_customised');
    }
    setActiveView('quotation');
  };

  const handleGenerateQuotationFromPhase11 = () => {
    if (
      !assessment.isConfirmed ||
      !analysis.isProfileConfirmed ||
      !analysis.profile ||
      !recommendations.result
    ) {
      setActiveView(assessment.isConfirmed ? 'analysis' : 'assessment');
      return;
    }
    if (!quotation.latestVersion) {
      quotation.generateQuotation('phase11_segmented');
    } else {
      quotation.requestSourceMode('phase11_segmented');
    }
    setActiveView('quotation');
  };

  const handleEditAssessmentFromAnalysis = () => {
    assessment.reopenForEditing();
    setActiveView('assessment');
  };

  const handleNavigateWelcome = (sectionId?: string) => {
    setActiveView('welcome');
    if (sectionId) {
      setPendingSectionId(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    document.getElementById('main-content')?.focus({ preventScroll: true });
  };

  const assessmentStatus: AssessmentProgressStatus = assessment.isConfirmed
    ? 'completed'
    : assessment.hasProgress
      ? 'in_progress'
      : 'not_started';

  return (
    <ErrorBoundary>
      <AppLayout
        appName={config.appName}
        activeView={activeView}
        navItems={PRIMARY_NAV_ITEMS}
        onStartCurating={handleStartCurating}
        onNavigateWelcome={handleNavigateWelcome}
      >
        {activeView === 'quotation' &&
        assessment.isConfirmed &&
        analysis.isProfileConfirmed &&
        analysis.profile &&
        recommendations.result ? (
          <QuotationPage
            appName={config.appName}
            quotation={quotation}
            onBackToSegmentation={handleOpenSegmentation}
            onBackToCustomisation={handleOpenCustomisation}
            onBackToComparison={handleOpenComparison}
          />
        ) : activeView === 'segmentation' &&
          assessment.isConfirmed &&
          analysis.isProfileConfirmed &&
          analysis.profile &&
          recommendations.result ? (
          <SegmentationPage
            appName={config.appName}
            assessmentData={assessment.data}
            profile={analysis.profile}
            segmentation={segmentation}
            onBackToCustomisation={handleOpenCustomisation}
            onBackToComparison={handleOpenComparison}
            onBackToAnalysis={handleOpenAnalysis}
            onGenerateQuotation={handleGenerateQuotationFromPhase11}
          />
        ) : activeView === 'customisation' &&
          assessment.isConfirmed &&
          analysis.isProfileConfirmed &&
          analysis.profile &&
          recommendations.result ? (
          <CustomisationPage
            appName={config.appName}
            assessmentData={assessment.data}
            profile={analysis.profile}
            customisation={customisation}
            onBackToComparison={handleOpenComparison}
            onBackToRecommendations={handleOpenRecommendations}
            onBackToAnalysis={handleOpenAnalysis}
            onOpenSegmentation={handleOpenSegmentation}
            onGenerateQuotation={handleGenerateQuotationFromPhase10}
          />
        ) : activeView === 'comparison' &&
          assessment.isConfirmed &&
          analysis.isProfileConfirmed &&
          analysis.profile &&
          recommendations.result ? (
          <ComparisonPage
            appName={config.appName}
            assessmentData={assessment.data}
            profile={analysis.profile}
            recommendationRun={recommendations.result}
            comparison={comparison}
            onBackToRecommendations={handleOpenRecommendations}
            onBackToTemplates={handleOpenTemplates}
            onBackToAnalysis={handleOpenAnalysis}
            onOpenCustomisation={handleOpenCustomisation}
          />
        ) : activeView === 'recommendations' &&
          assessment.isConfirmed &&
          analysis.isProfileConfirmed &&
          analysis.profile ? (
          <RecommendationsPage
            appName={config.appName}
            assessmentData={assessment.data}
            profile={analysis.profile}
            recommendations={recommendations}
            comparison={comparison}
            onBackToTemplates={handleOpenTemplates}
            onBackToCatalogue={handleOpenCatalogue}
            onBackToScenarios={handleOpenScenarios}
            onBackToAnalysis={handleOpenAnalysis}
            onOpenComparison={handleOpenComparison}
          />
        ) : activeView === 'templates' &&
          assessment.isConfirmed &&
          analysis.isProfileConfirmed &&
          analysis.profile ? (
          <TemplatesPage
            appName={config.appName}
            assessmentData={assessment.data}
            profile={analysis.profile}
            templates={templates}
            onBackToCatalogue={handleOpenCatalogue}
            onBackToScenarios={handleOpenScenarios}
            onBackToAnalysis={handleOpenAnalysis}
            onExploreRecommendations={handleOpenRecommendations}
          />
        ) : activeView === 'catalogue' &&
          assessment.isConfirmed &&
          analysis.isProfileConfirmed &&
          analysis.profile ? (
          <CataloguePage
            appName={config.appName}
            assessmentData={assessment.data}
            profile={analysis.profile}
            catalogue={catalogue}
            onBackToScenarios={handleOpenScenarios}
            onBackToAnalysis={handleOpenAnalysis}
            onExploreTemplates={handleOpenTemplates}
          />
        ) : activeView === 'scenarios' &&
          assessment.isConfirmed &&
          analysis.isProfileConfirmed ? (
          <ScenariosPage
            appName={config.appName}
            assessmentData={assessment.data}
            scenarios={scenarios}
            onBackToAnalysis={handleOpenAnalysis}
            onExploreCatalogue={handleOpenCatalogue}
          />
        ) : activeView === 'analysis' && analysis.profile ? (
          <AnalysisPage
            appName={config.appName}
            profile={analysis.profile}
            isProfileConfirmed={analysis.isProfileConfirmed}
            onConfirmProfile={analysis.confirmProfile}
            onReopenAnalysis={analysis.reopenAnalysis}
            onExploreScenarios={handleOpenScenarios}
            onExploreCatalogue={handleOpenCatalogue}
            onBackToAssessment={handleStartAssessment}
            onEditAssessment={handleEditAssessmentFromAnalysis}
          />
        ) : activeView === 'assessment' ? (
          <AssessmentPage
            appName={config.appName}
            assessment={assessment}
            isProfileConfirmed={analysis.isProfileConfirmed}
            onAnalyseNeeds={handleOpenAnalysis}
            onBackToCurator={handleStartCurating}
          />
        ) : activeView === 'curator' ? (
          <CuratorPage
            appName={config.appName}
            onBackToWelcome={() => {
              handleNavigateWelcome();
            }}
            onStartAssessment={handleStartAssessment}
            assessmentStatus={assessmentStatus}
          />
        ) : (
          <HomePage appName={config.appName} onStartCurating={handleStartCurating} />
        )}
      </AppLayout>
    </ErrorBoundary>
  );
}

export default App;

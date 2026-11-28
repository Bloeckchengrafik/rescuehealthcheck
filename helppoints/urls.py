from rest_framework.routers import DefaultRouter
from .views import HelpPointViewSet

router = DefaultRouter()
router.register("helppoints", HelpPointViewSet)
urlpatterns = router.urls
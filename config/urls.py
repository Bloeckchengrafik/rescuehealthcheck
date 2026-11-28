from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("rescuehealthcheck.urls")),
    path("api/", include("helppoints.urls")),
]
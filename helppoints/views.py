from rest_framework import viewsets
from .models import HelpPoint
from .serializers import HelpPointSerializer


class HelpPointViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = HelpPoint.objects.all()
    serializer_class = HelpPointSerializer
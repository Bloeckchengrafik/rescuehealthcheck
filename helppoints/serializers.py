# helppoints/serializers.py
from rest_framework import serializers
from .models import HelpPoint


class HelpPointSerializer(serializers.ModelSerializer):
    status = serializers.ReadOnlyField()
    available = serializers.ReadOnlyField()

    class Meta:
        model = HelpPoint
        fields = ["id", "name", "kind", "lat", "lon",
                  "available", "status", "updated_at"]
# helppoints/models.py
from django.db import models
from django.utils import timezone

class HelpPoint(models.Model):
    name = models.CharField(max_length=200)
    kind = models.CharField(max_length=50, blank=True)      # shelter, info point, clinic
    lat = models.FloatField()
    lon = models.FloatField()
    capacity = models.PositiveIntegerField()
    occupied = models.PositiveIntegerField(default=0)
    accepting_referrals = models.BooleanField(default=True)
    updated_at = models.DateTimeField(default=timezone.now)

    NEARLY_FULL_RATIO = 0.2  # orange when 20% or less of spaces remain

    def __str__(self):
        return f"{self.name} ({self.status})"

    @property
    def available(self):
        return max(self.capacity - self.occupied, 0)

    @property
    def status(self):
        if not self.accepting_referrals or self.available == 0:
            return "closed"        # red
        if self.available / self.capacity <= self.NEARLY_FULL_RATIO:
            return "nearly_full"   # orange
        return "available"         # green
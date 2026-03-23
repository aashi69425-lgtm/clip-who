from decimal import Decimal
from django.db import models
from django.core.exceptions import ValidationError
from django.utils import timezone
import os
import uuid


def campaign_image_upload_to(instance, filename):
    return f"campaigns/{instance.pk}/{filename}"


class Campaign(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        ABOUT_TO_END = "about_to_end", "About to end"
        PAUSED = "paused", "Paused"
        EXPIRED = "expired", "Expired"

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to=campaign_image_upload_to, blank=True, null=True)
    link = models.TextField(blank=True)
    budget = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal("0.00"))
    price_per_view = models.DecimalField(max_digits=10, decimal_places=4, blank=True, null=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True,
    )
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True, db_index=True)

    start_date = models.DateTimeField(blank=True, null=True)
    end_date = models.DateTimeField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title

    def clean(self):
        if self.end_date and self.start_date and self.end_date < self.start_date:
            raise ValidationError("End date cannot be before start date.")

    @property
    def is_currently_running(self):
        now = timezone.now()
        if not self.is_active or self.status != self.Status.ACTIVE:
            return False
        if self.start_date and self.start_date > now:
            return False
        if self.end_date and self.end_date < now:
            return False
        return True

    # ── display helpers ──────────────────────────────────────
    @property
    def formatted_budget(self):
        if not self.budget:
            return "$0"
        return "${:,.0f}".format(self.budget)

    @property
    def formatted_ppv(self):
        if not self.price_per_view:
            return ""
        return "${:.4f}/view".format(self.price_per_view)

    @property
    def status_css_class(self):
        return "status-{}".format(self.status)

class Results(models.Model):
    views = models.DecimalField(max_digits=10, decimal_places=0, blank=True, null=True)
    clippers = models.DecimalField(max_digits=10, decimal_places=0, blank=True, null=True)
    retention = models.DecimalField(max_digits=10, decimal_places=0, blank=True, null=True)
    roi = models.DecimalField(max_digits=10, decimal_places=0, blank=True, null=True)

    def __str__(self):
        return "Results"
    
class Reviews(models.Model):
    name = models.CharField(max_length=255,null=False)
    rating = models.DecimalField(decimal_places=0, max_digits=10)
    comment = models.TextField()
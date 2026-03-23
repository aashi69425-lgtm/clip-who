from django.contrib import admin
from .models import Campaign


@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'title',
        'status',
        'is_active',
        'is_featured',
        'budget',
        'price_per_view',
        'start_date',
        'end_date',
        'created_at',
    )
    list_filter = (
        'status',
        'is_active',
        'is_featured',
        'created_at',
        'start_date',
        'end_date',
    )
    search_fields = (
        'title',
        'description',
        'link',
    )
    readonly_fields = (
        'created_at',
        'updated_at',
        'is_currently_running',
        'formatted_budget',
        'formatted_ppv',
        'status_css_class',
    )
    ordering = ('-created_at',)

    fieldsets = (
        ('Basic Info', {
            'fields': ('title', 'description', 'image', 'link')
        }),
        ('Pricing', {
            'fields': ('budget', 'price_per_view')
        }),
        ('Status', {
            'fields': ('status', 'is_active', 'is_featured')
        }),
        ('Schedule', {
            'fields': ('start_date', 'end_date')
        }),
        ('Computed Info', {
            'fields': (
                'is_currently_running',
                'formatted_budget',
                'formatted_ppv',
                'status_css_class',
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )

    def is_currently_running(self, obj):
        return obj.is_currently_running
    is_currently_running.boolean = True
    is_currently_running.short_description = "Currently Running"

    def formatted_budget(self, obj):
        return obj.formatted_budget
    formatted_budget.short_description = "Formatted Budget"

    def formatted_ppv(self, obj):
        return obj.formatted_ppv
    formatted_ppv.short_description = "Formatted PPV"

    def status_css_class(self, obj):
        return obj.status_css_class
    status_css_class.short_description = "Status CSS Class"
from django import forms
from .models import Campaign, Results, Reviews


class CampaignForm(forms.ModelForm):
    class Meta:
        model = Campaign
        fields = [
            "title", "description", "image", "link",
            "budget", "price_per_view", "status",
            "is_featured", "is_active", "start_date", "end_date",
        ]
        widgets = {
            "description": forms.Textarea(attrs={"rows": 3}),
            "start_date": forms.DateTimeInput(
                attrs={"type": "datetime-local"},
                format="%Y-%m-%dT%H:%M",
            ),
            "end_date": forms.DateTimeInput(
                attrs={"type": "datetime-local"},
                format="%Y-%m-%dT%H:%M",
            ),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        datetime_formats = [
            "%Y-%m-%dT%H:%M",
            "%Y-%m-%dT%H:%M:%S",
            "%Y-%m-%d %H:%M:%S",
            "%Y-%m-%d %H:%M",
        ]
        self.fields["start_date"].input_formats = datetime_formats
        self.fields["end_date"].input_formats = datetime_formats
        for field_name, field in self.fields.items():
            if isinstance(field.widget, forms.CheckboxInput):
                continue
            field.widget.attrs.setdefault("placeholder", field.label)


class ResultsForm(forms.ModelForm):
    class Meta:
        model = Results
        fields = ["views", "clippers", "retention", "roi"]
        widgets = {
            "views": forms.TextInput(attrs={
                "placeholder": "e.g. 2.5M+",
                "class": "result-input",
            }),
            "clippers": forms.TextInput(attrs={
                "placeholder": "e.g. 500+",
                "class": "result-input",
            }),
            "retention": forms.TextInput(attrs={
                "placeholder": "e.g. 94%",
                "class": "result-input",
            }),
            "roi": forms.TextInput(attrs={
                "placeholder": "e.g. 12x",
                "class": "result-input",
            }),
        }

class ReviewForm(forms.ModelForm):
    class Meta:
        model = Reviews
        fields = ["name", "rating", "comment"]
        widgets = {
            "name": forms.TextInput(attrs={
                "placeholder": "e.g. Sarah Chen",
                "class": "review-input",
            }),
            "rating": forms.NumberInput(attrs={
                "min": "1", "max": "5", "placeholder": "1-5",
                "class": "review-input",
            }),
            "comment": forms.Textarea(attrs={
                "rows": 2,
                "placeholder": "What did they say about ClipWho?",
                "class": "review-input",
            }),
        }
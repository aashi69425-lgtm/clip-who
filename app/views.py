from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib import messages
from .models import Campaign, Results, Reviews
from .forms import CampaignForm, ResultsForm, ReviewForm


def home(request):
    result, _ = Results.objects.get_or_create(id=1)
    reviews = Reviews.objects.all().order_by('-id')

    if request.method == 'POST' and 'home_review_submit' in request.POST:
        review_form = ReviewForm(request.POST)
        if review_form.is_valid():
            review_form.save()
            messages.success(request, 'Thank you for your review!')
            return redirect('/#reviews')

    return render(request, "home.html", {
        "result": result,
        "reviews": reviews,
    })


def campaign(request):
    campaigns = Campaign.objects.all()
    featured_campaigns = campaigns.filter(
        is_featured=True, is_active=True,
    ).exclude(status=Campaign.Status.EXPIRED)
    return render(request, "campaign.html", {
        "campaigns": campaigns,
        "featured_campaigns": featured_campaigns,
    })


@staff_member_required
def admin_dashboard(request):
    if request.method == 'POST' and 'campaign_submit' in request.POST:
        form = CampaignForm(request.POST, request.FILES)
        if form.is_valid():
            c = form.save()
            messages.success(request, f'Campaign "{c.title}" created!')
            return redirect('/camp/admin-dashboard/')
    else:
        form = CampaignForm()

    results_instance, _ = Results.objects.get_or_create(id=1)
    if request.method == 'POST' and 'result_submit' in request.POST:
        result_form = ResultsForm(request.POST, instance=results_instance)
        if result_form.is_valid():
            result_form.save()
            messages.success(request, 'Results updated!')
            return redirect('/camp/admin-dashboard/#edit-results')
    else:
        result_form = ResultsForm(instance=results_instance)

    if request.method == 'POST' and 'review_submit' in request.POST:
        review_form = ReviewForm(request.POST)
        if review_form.is_valid():
            r = review_form.save()
            messages.success(request, f'Review by "{r.name}" added!')
            return redirect('/camp/admin-dashboard/#manage-reviews')
    else:
        review_form = ReviewForm()

    campaigns = Campaign.objects.all().order_by('-created_at')
    reviews = Reviews.objects.all().order_by('-id')

    return render(request, 'admin_dashboard.html', {
        'form': form,
        'result_form': result_form,
        'review_form': review_form,
        'campaigns': campaigns,
        'reviews': reviews,
        'editing_campaign': None,
        'editing_review': None,
    })


@staff_member_required
def edit_campaign(request, campaign_id):
    campaign_obj = get_object_or_404(Campaign, id=campaign_id)
    if request.method == 'POST':
        form = CampaignForm(request.POST, request.FILES, instance=campaign_obj)
        if form.is_valid():
            form.save()
            messages.success(request, f'Campaign "{campaign_obj.title}" updated!')
            return redirect('/camp/admin-dashboard/')
    else:
        form = CampaignForm(instance=campaign_obj)

    results_instance, _ = Results.objects.get_or_create(id=1)
    result_form = ResultsForm(instance=results_instance)
    review_form = ReviewForm()
    campaigns = Campaign.objects.all().order_by('-created_at')
    reviews = Reviews.objects.all().order_by('-id')

    return render(request, 'admin_dashboard.html', {
        'form': form, 'result_form': result_form, 'review_form': review_form,
        'campaigns': campaigns, 'reviews': reviews,
        'editing_campaign': campaign_obj, 'editing_review': None,
    })


@staff_member_required
def delete_campaign(request, campaign_id):
    campaign_obj = get_object_or_404(Campaign, id=campaign_id)
    if request.method == 'POST':
        title = campaign_obj.title
        campaign_obj.delete()
        messages.success(request, f'Campaign "{title}" deleted!')
        return redirect('/camp/admin-dashboard/')
    return render(request, 'delete_campaign.html', {'campaign': campaign_obj})


@staff_member_required
def edit_results(request):
    results, _ = Results.objects.get_or_create(id=1)
    if request.method == 'POST':
        form = ResultsForm(request.POST, instance=results)
        if form.is_valid():
            form.save()
            messages.success(request, 'Results updated!')
            return redirect('/camp/admin-dashboard/results/change/')
    else:
        form = ResultsForm(instance=results)
    return render(request, 'edit_results.html', {'form': form, 'results': results})


@staff_member_required
def edit_review(request, review_id):
    review_obj = get_object_or_404(Reviews, id=review_id)
    if request.method == 'POST':
        review_form = ReviewForm(request.POST, instance=review_obj)
        if review_form.is_valid():
            review_form.save() 
            messages.success(request, f'Review by "{review_obj.name}" updated!')
            return redirect('/camp/admin-dashboard/#manage-reviews')
    else:
        review_form = ReviewForm(instance=review_obj)

    form = CampaignForm()
    results_instance, _ = Results.objects.get_or_create(id=1)
    result_form = ResultsForm(instance=results_instance)
    campaigns = Campaign.objects.all().order_by('-created_at')
    reviews = Reviews.objects.all().order_by('-id')

    return render(request, 'admin_dashboard.html', {
        'form': form, 'result_form': result_form, 'review_form': review_form,
        'campaigns': campaigns, 'reviews': reviews,
        'editing_campaign': None, 'editing_review': review_obj,
    })


@staff_member_required
def delete_review(request, review_id):
    review_obj = get_object_or_404(Reviews, id=review_id)
    if request.method == 'POST':
        name = review_obj.name
        review_obj.delete()
        messages.success(request, f'Review by "{name}" deleted!')
        return redirect('/camp/admin-dashboard/#manage-reviews')
    return redirect('/camp/admin-dashboard/')


@staff_member_required
def delete_all_reviews(request):
    if request.method == 'POST':
        count = Reviews.objects.count()
        Reviews.objects.all().delete()
        messages.success(request, f'All {count} reviews deleted!')
        return redirect('/camp/admin-dashboard/#manage-reviews')
    return redirect('/camp/admin-dashboard/')
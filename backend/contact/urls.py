from django.urls import path
from .views import SubmitContactFormView

urlpatterns = [
    path('', SubmitContactFormView.as_view(), name='submit_contact_form'),
]

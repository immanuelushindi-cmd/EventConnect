from django.urls import path
from .views import EventListCreate, EventDetail, BookTicket, MyTickets
urlpatterns = [
    path('events/', EventListCreate.as_view()),
    path('events/<int:pk>/', EventDetail.as_view()),
    path('events/<int:event_id>/book/', BookTicket.as_view()),
    path('my-tickets/', MyTickets.as_view()),
]

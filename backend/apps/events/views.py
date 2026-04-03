from rest_framework import generics, permissions, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Event, Ticket
from .serializers import EventSerializer, TicketSerializer

class EventListCreate(generics.ListCreateAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter]
    search_fields = ['title','venue','category']
    def get_queryset(self):
        qs = Event.objects.filter(is_published=True)
        cat = self.request.query_params.get('category')
        if cat: qs = qs.filter(category=cat)
        return qs
    def perform_create(self, s): s.save(organizer=self.request.user)

class EventDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class BookTicket(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request, event_id):
        try:
            event = Event.objects.get(pk=event_id)
            qty = request.data.get('quantity', 1)
            if event.available_seats < qty:
                return Response({'error': 'Not enough seats'}, status=400)
            ticket, created = Ticket.objects.get_or_create(
                event=event, attendee=request.user,
                defaults={'quantity': qty, 'total_paid': event.price * qty}
            )
            if not created:
                return Response({'error': 'Already booked'}, status=400)
            event.available_seats -= qty
            event.save()
            return Response(TicketSerializer(ticket).data, status=201)
        except Event.DoesNotExist:
            return Response({'error': 'Event not found'}, status=404)

class MyTickets(generics.ListAPIView):
    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Ticket.objects.filter(attendee=self.request.user)

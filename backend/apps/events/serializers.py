from rest_framework import serializers
from .models import Event, Ticket

class EventSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source='organizer.full_name', read_only=True)
    sold_pct = serializers.SerializerMethodField()
    class Meta:
        model = Event
        fields = ['id','title','description','category','venue','event_date','event_time','price','total_seats','available_seats','sold_pct','is_published','organizer_name','created_at']
        read_only_fields = ['id','organizer_name','created_at']
    def get_sold_pct(self, obj):
        if obj.total_seats == 0: return 0
        return round((obj.total_seats - obj.available_seats) / obj.total_seats * 100, 1)

class TicketSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)
    event_date = serializers.DateField(source='event.event_date', read_only=True)
    class Meta:
        model = Ticket
        fields = ['id','event','event_title','event_date','ticket_code','quantity','total_paid','status','booked_at']
        read_only_fields = ['id','ticket_code','booked_at']

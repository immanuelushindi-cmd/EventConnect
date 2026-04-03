from django.db import models
from django.contrib.auth import get_user_model
User = get_user_model()

class Event(models.Model):
    CATEGORIES = [('tech','Tech'),('music','Music'),('sports','Sports'),('art','Art'),('food','Food'),('business','Business'),('other','Other')]
    organizer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='organized_events')
    title = models.CharField(max_length=255)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORIES, default='other')
    venue = models.CharField(max_length=255)
    event_date = models.DateField()
    event_time = models.TimeField()
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_seats = models.PositiveIntegerField()
    available_seats = models.PositiveIntegerField()
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ['event_date','event_time']
    def __str__(self): return self.title

class Ticket(models.Model):
    STATUS = [('active','Active'),('cancelled','Cancelled'),('used','Used')]
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='tickets')
    attendee = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tickets')
    ticket_code = models.CharField(max_length=20, unique=True)
    quantity = models.PositiveIntegerField(default=1)
    total_paid = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS, default='active')
    booked_at = models.DateTimeField(auto_now_add=True)
    class Meta: unique_together = ['event','attendee']
    def save(self, *args, **kwargs):
        if not self.ticket_code:
            import random, string
            self.ticket_code = 'TKT-' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
        super().save(*args, **kwargs)

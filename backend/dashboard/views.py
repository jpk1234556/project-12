from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Count, Avg

from core.models import Student, Sponsor, Sponsorship, EducationProgress


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def admin_summary(request):
    # Basic aggregates
    total_students = Student.objects.count()
    total_sponsors = Sponsor.objects.count()
    active_sponsorships = Sponsorship.objects.filter(status=Sponsorship.Status.ACTIVE).count()

    # Progress average by level
    avg_scores = (
        EducationProgress.objects.values('level')
        .annotate(avg=Avg('score'))
        .order_by('level')
    )
    avg_by_level = {row['level']: float(row['avg'] or 0) for row in avg_scores}

    return Response({
        'totals': {
            'students': total_students,
            'sponsors': total_sponsors,
            'active_sponsorships': active_sponsorships,
        },
        'avg_scores_by_level': avg_by_level,
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def sponsor_summary(request):
    # If user is a sponsor, scope results to their students
    if hasattr(request.user, 'sponsor_profile') and request.user.sponsor_profile:
        sponsor = request.user.sponsor_profile
        student_ids = Sponsorship.objects.filter(sponsor=sponsor).values_list('student_id', flat=True)
        students = Student.objects.filter(id__in=student_ids)
        progress = EducationProgress.objects.filter(student_id__in=student_ids)
    else:
        students = Student.objects.none()
        progress = EducationProgress.objects.none()

    return Response({
        'totals': {
            'students': students.count(),
        },
        'recent_progress': [
            {
                'student_id': p.student_id,
                'student': str(p.student),
                'level': p.level,
                'year': p.year,
                'term': p.term,
                'score': float(p.score or 0),
            }
            for p in progress.order_by('-created_at')[:10]
        ]
    })

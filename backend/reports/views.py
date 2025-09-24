from io import BytesIO
from datetime import datetime

from django.http import HttpResponse
from django.utils.encoding import smart_str
from rest_framework.decorators import api_view, permission_classes
from rest_framework import permissions
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
import xlsxwriter

from core.models import Student, Sponsor, Sponsorship, EducationProgress


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def sponsor_presentation_pdf(request, sponsor_id: int):
    # Access control: allow admin or the sponsor owner
    sponsor = Sponsor.objects.filter(id=sponsor_id).first()
    if sponsor is None:
        return HttpResponse(status=404)
    if not (getattr(request.user, 'is_admin', None) and request.user.is_admin()) and getattr(request.user, 'sponsor_profile', None) != sponsor:
        return HttpResponse(status=403)

    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    p.setFont("Helvetica-Bold", 16)
    p.drawString(50, height - 50, f"Sponsor Presentation Report: {sponsor.organization_name}")
    p.setFont("Helvetica", 11)
    p.drawString(50, height - 70, f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%SZ')}")

    y = height - 110
    p.setFont("Helvetica-Bold", 12)
    p.drawString(50, y, "Sponsored Students:")
    y -= 20
    p.setFont("Helvetica", 11)

    student_ids = Sponsorship.objects.filter(sponsor=sponsor).values_list('student_id', flat=True)
    students = Student.objects.filter(id__in=student_ids)

    for s in students:
        progress = EducationProgress.objects.filter(student=s).order_by('-year', 'term').first()
        latest = f"Latest: {progress.level} {progress.year} {progress.term} Score: {progress.score}" if progress else "Latest: N/A"
        line = f"- {s.first_name} {s.last_name} | Guardian: {s.guardian or 'N/A'} | {latest}"
        if y < 80:
            p.showPage()
            y = height - 80
        p.drawString(60, y, smart_str(line))
        y -= 20

    p.showPage()
    p.save()

    buffer.seek(0)
    response = HttpResponse(buffer, content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="sponsor_{sponsor_id}_presentation.pdf"'
    return response


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def students_export_excel(request):
    # Admin only
    if not (getattr(request.user, 'is_admin', None) and request.user.is_admin()):
        return HttpResponse(status=403)

    rows = list(
        Student.objects.select_related('guardian')
        .values(
            'id', 'first_name', 'last_name', 'dob', 'gender', 'guardian__first_name', 'guardian__last_name', 'guardian_status'
        )
    )

    buffer = BytesIO()
    workbook = xlsxwriter.Workbook(buffer, {'in_memory': True})
    worksheet = workbook.add_worksheet('Students')

    headers = [
        'ID', 'First Name', 'Last Name', 'DOB', 'Gender', 'Guardian First Name', 'Guardian Last Name', 'Guardian Status'
    ]
    header_format = workbook.add_format({'bold': True, 'bg_color': '#F2F2F2'})
    date_format = workbook.add_format({'num_format': 'yyyy-mm-dd'})

    for col, h in enumerate(headers):
        worksheet.write(0, col, h, header_format)

    for r, row in enumerate(rows, start=1):
        worksheet.write(r, 0, row['id'])
        worksheet.write(r, 1, row['first_name'])
        worksheet.write(r, 2, row['last_name'])
        # DOB may be None or a date; write as string for simplicity
        worksheet.write(r, 3, row['dob'].isoformat() if row['dob'] else '')
        worksheet.write(r, 4, row['gender'] or '')
        worksheet.write(r, 5, row['guardian__first_name'] or '')
        worksheet.write(r, 6, row['guardian__last_name'] or '')
        worksheet.write(r, 7, row['guardian_status'] or '')

    worksheet.autofilter(0, 0, len(rows), len(headers)-1)
    worksheet.freeze_panes(1, 0)
    workbook.close()
    buffer.seek(0)

    response = HttpResponse(buffer.getvalue(), content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    response['Content-Disposition'] = 'attachment; filename="students_export.xlsx"'
    return response

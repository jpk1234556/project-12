from django.urls import path
from .views import sponsor_presentation_pdf, students_export_excel

urlpatterns = [
    path('sponsor/<int:sponsor_id>/presentation.pdf', sponsor_presentation_pdf, name='sponsor-presentation-pdf'),
    path('students/export.xlsx', students_export_excel, name='students-export-excel'),
]

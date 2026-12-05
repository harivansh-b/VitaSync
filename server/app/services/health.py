"""Plain rules for vitals and symptom triage. No model output is involved in either."""
from __future__ import annotations

from ..models import HealthProfile, HealthScore, SymptomCheck, SymptomResult

EMERGENCY_SIGNS = {"chest_pain", "breathing", "fainting", "bleeding", "stroke", "confusion"}
SAME_DAY_SIGNS = {"high_fever", "stiff_neck", "dehydration"}


def score(profile: HealthProfile) -> HealthScore:
    """Compare recorded vitals with common adult resting ranges."""
    points, notes, recorded = 100, [], 0
    if profile.heart_rate is not None:
        recorded += 1
        if not 60 <= profile.heart_rate <= 100:
            points -= 10
            notes.append("Heart rate is outside 60 to 100 bpm")
    if profile.blood_oxygen is not None:
        recorded += 1
        if profile.blood_oxygen < 95:
            points -= 25 if profile.blood_oxygen < 92 else 15
            notes.append("Blood oxygen is below 95%")
    if profile.temperature_f is not None:
        recorded += 1
        if not 97 <= profile.temperature_f <= 99:
            points -= 10
            notes.append("Temperature is outside 97 to 99 °F")
    if profile.blood_pressure:
        recorded += 1
        systolic, diastolic = (int(part) for part in profile.blood_pressure.split("/"))
        if systolic >= 180 or diastolic >= 120:
            points -= 40
            notes.append("Blood pressure is very high. Seek medical care, urgently if you feel unwell")
        elif systolic >= 130 or diastolic >= 80:
            points -= 15
            notes.append("Blood pressure is above 130/80")
        elif systolic < 90 or diastolic < 60:
            points -= 15
            notes.append("Blood pressure is below 90/60")
    if not recorded:
        return HealthScore(score=None, status="No vitals yet")
    status = "In range" if points == 100 else "Mostly in range" if points >= 80 else "Needs attention"
    return HealthScore(score=points, status=status, notes=notes)


def triage(check: SymptomCheck) -> SymptomResult:
    signs = set(check.warning_signs)
    if signs & EMERGENCY_SIGNS:
        return SymptomResult(level="emergency", title="Get emergency help now", advice="Call 112 (India) or your local emergency number, or go to the nearest emergency department. Do not drive yourself.")
    if signs & SAME_DAY_SIGNS or check.severity >= 8:
        return SymptomResult(level="today", title="See a clinician today", advice="Contact a doctor or urgent care clinic today. If it gets worse while you wait, call 112 or your local emergency number.")
    if check.severity >= 5 or check.duration in {"week", "longer"}:
        return SymptomResult(level="soon", title="Book an appointment", advice="Arrange to see a doctor in the next few days. Note when the symptom happens and what makes it better or worse.")
    return SymptomResult(level="self_care", title="Watch it at home for now", advice="Rest, drink fluids and check again tomorrow. See a doctor if it lasts more than a week, gets worse, or a warning sign appears.")

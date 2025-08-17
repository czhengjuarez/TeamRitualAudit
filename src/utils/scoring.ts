interface PillarScores {
  weeklyRhythm: number
  decisionMaking: number
  handoffQuality: number
  adaptability: number
}

interface WeeklyRhythmData {
  meetingsPerWeek?: number
  agendaClarity: number
  timeManagement: number
  urgentVsPlanned?: number
  workBalance?: number
  rightPeople: number
  rightPeoplePresent?: number
}

interface DecisionMakingData {
  roleClarity: number
  disagreementResolution?: number
  conflictResolution?: number
  decisionOwnership: number
  communicationQuality: number
  decisionStability: number
}

interface HandoffQualityData {
  readyCriteriaClarity?: number
  readyCriteria?: number
  handoffCompleteness: number
  changeManagement: number
  feedbackIntegration: number
  reworkPrevention: number
}

interface AdaptabilityData {
  pivotSpeed: number
  changeCommunication: number
  ritualResilience: number
  qualityMaintenance: number
}

export interface AuditData {
  teamName: string
  weeklyRhythm: WeeklyRhythmData
  decisionMaking: DecisionMakingData
  handoffQuality: HandoffQualityData
  adaptability: AdaptabilityData
}

// Calculate meeting efficiency based on number of meetings
const calculateMeetingEfficiency = (meetingsPerWeek: number): number => {
  // Optimal range is 3-8 meetings per week
  if (meetingsPerWeek >= 3 && meetingsPerWeek <= 8) return 100
  if (meetingsPerWeek >= 2 && meetingsPerWeek <= 10) return 80
  if (meetingsPerWeek >= 1 && meetingsPerWeek <= 12) return 60
  if (meetingsPerWeek === 0 || meetingsPerWeek > 15) return 20
  return 40
}

// Calculate Weekly Rhythm score (25% of overall)
export const calculateWeeklyRhythm = (data: WeeklyRhythmData): number => {
  const meetingEfficiency = data.meetingsPerWeek ? calculateMeetingEfficiency(data.meetingsPerWeek) : 75
  const workBalance = data.workBalance || data.urgentVsPlanned || 75
  const rightPeople = data.rightPeople || data.rightPeoplePresent || 75
  
  return Math.round(
    (meetingEfficiency * 0.3) +
    (data.agendaClarity * 0.2) +
    (data.timeManagement * 0.2) +
    (workBalance * 0.15) +
    (rightPeople * 0.15)
  )
}

// Calculate Decision Making score (30% of overall)
export const calculateDecisionMaking = (data: DecisionMakingData): number => {
  const conflictRes = data.conflictResolution || data.disagreementResolution || 75
  
  return Math.round(
    (data.roleClarity * 0.25) +
    (conflictRes * 0.2) +
    (data.decisionOwnership * 0.25) +
    (data.communicationQuality * 0.2) +
    (data.decisionStability * 0.1)
  )
}

// Calculate Handoff Quality score (25% of overall)
export const calculateHandoffQuality = (data: HandoffQualityData): number => {
  // Note: handoffCompleteness and reworkPrevention are reverse scored
  const handoffCompleteness = 100 - data.handoffCompleteness
  const reworkPrevention = 100 - data.reworkPrevention
  const readyCriteria = data.readyCriteria || data.readyCriteriaClarity || 75
  
  return Math.round(
    (readyCriteria * 0.3) +
    (handoffCompleteness * 0.2) +
    (data.changeManagement * 0.2) +
    (data.feedbackIntegration * 0.2) +
    (reworkPrevention * 0.1)
  )
}

// Calculate Adaptability score (20% of overall)
export const calculateAdaptability = (data: AdaptabilityData): number => {
  return Math.round(
    (data.pivotSpeed * 0.3) +
    (data.changeCommunication * 0.3) +
    (data.ritualResilience * 0.2) +
    (data.qualityMaintenance * 0.2)
  )
}

// Calculate individual pillar scores
export const calculatePillarScores = (auditData: AuditData): PillarScores => {
  return {
    weeklyRhythm: calculateWeeklyRhythm(auditData.weeklyRhythm),
    decisionMaking: calculateDecisionMaking(auditData.decisionMaking),
    handoffQuality: calculateHandoffQuality(auditData.handoffQuality),
    adaptability: calculateAdaptability(auditData.adaptability)
  }
}

// Calculate overall team ritual health score
export const calculateOverallScore = (pillarScores: PillarScores): number => {
  return Math.round(
    (pillarScores.weeklyRhythm * 0.25) +
    (pillarScores.decisionMaking * 0.30) +
    (pillarScores.handoffQuality * 0.25) +
    (pillarScores.adaptability * 0.20)
  )
}

// Main scoring function
export const calculateTeamScore = (auditData: AuditData) => {
  const pillarScores = calculatePillarScores(auditData)
  const overallScore = calculateOverallScore(pillarScores)
  
  return {
    teamName: auditData.teamName,
    ...pillarScores,
    overallScore,
    lastAudit: new Date().toISOString().split('T')[0] // Today's date
  }
}

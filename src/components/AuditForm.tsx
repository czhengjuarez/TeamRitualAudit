import { useState } from 'react'
import { X, ChevronRight, Save } from 'lucide-react'
import { buttonClass, cardClass, fieldClass, labelClass, inputClass } from '@ops-forward/keel'

export interface AuditFormData {
  teamName: string
  weeklyRhythm: {
    agendaClarity: number
    timeManagement: number
    workBalance: number
    rightPeople: number
  }
  decisionMaking: {
    roleClarity: number
    conflictResolution: number
    decisionOwnership: number
    communicationQuality: number
    decisionStability: number
  }
  handoffQuality: {
    readyCriteria: number
    handoffCompleteness: number
    changeManagement: number
    feedbackIntegration: number
    reworkPrevention: number
  }
  adaptability: {
    pivotSpeed: number
    changeCommunication: number
    ritualResilience: number
    qualityMaintenance: number
  }
}

interface AuditFormProps {
  onSubmit: (data: AuditFormData) => void
  onClose: () => void
  initialData?: AuditFormData
  isEditing?: boolean
}

const AuditForm: React.FC<AuditFormProps> = ({ onSubmit, onClose, initialData, isEditing = false }) => {
  const [currentStep, setCurrentStep] = useState(0)
  
  const [formData, setFormData] = useState<AuditFormData>(initialData || {
    teamName: '',
    weeklyRhythm: {
      agendaClarity: 50,
      timeManagement: 50,
      workBalance: 50,
      rightPeople: 50
    },
    decisionMaking: {
      roleClarity: 50,
      conflictResolution: 50,
      decisionOwnership: 50,
      communicationQuality: 50,
      decisionStability: 50
    },
    handoffQuality: {
      readyCriteria: 50,
      handoffCompleteness: 50,
      changeManagement: 50,
      feedbackIntegration: 50,
      reworkPrevention: 50
    },
    adaptability: {
      pivotSpeed: 50,
      changeCommunication: 50,
      ritualResilience: 50,
      qualityMaintenance: 50
    }
  })

  const steps = [
    { title: 'Team Info', key: 'teamInfo' },
    { title: 'Weekly Rhythm', key: 'weeklyRhythm' },
    { title: 'Decision Making', key: 'decisionMaking' },
    { title: 'Handoff Quality', key: 'handoffQuality' },
    { title: 'Adaptability', key: 'adaptability' }
  ]


  const SliderInput = ({ 
    label, 
    value, 
    onChange, 
    description,
    reverse = false,
    guidance
  }: { 
    label: string
    value: number
    onChange: (value: number) => void
    description?: string
    reverse?: boolean
    guidance?: {
      high: string
      medium: string
      low: string
    }
  }) => {
    const getColor = (val: number) => {
      const effectiveValue = reverse ? 100 - val : val
      if (effectiveValue >= 70) return 'bg-green-500'
      if (effectiveValue >= 40) return 'bg-yellow-500'
      return 'bg-red-500'
    }

    return (
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
          <span className={`px-2 py-1 rounded text-xs font-semibold text-white ${getColor(value)}`}>
            {value}
          </span>
        </div>
        {description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{description}</p>
        )}
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
        />
        <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
          <span>{reverse ? 'High' : 'Poor'}</span>
          <span>{reverse ? 'Low' : 'Excellent'}</span>
        </div>

        {/* Scoring Guidance */}
        {guidance && (
          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
            <h5 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Scoring Guide:</h5>
            <div className="space-y-1 text-xs">
              <div className="flex items-start gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full mt-0.5 flex-shrink-0"></div>
                <div>
                  <span className="font-medium text-green-700 dark:text-green-400">High (70-100):</span>
                  <span className="text-gray-600 dark:text-gray-400 ml-1">{guidance.high}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mt-0.5 flex-shrink-0"></div>
                <div>
                  <span className="font-medium text-yellow-700 dark:text-yellow-400">Medium (40-69):</span>
                  <span className="text-gray-600 dark:text-gray-400 ml-1">{guidance.medium}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full mt-0.5 flex-shrink-0"></div>
                <div>
                  <span className="font-medium text-red-700 dark:text-red-400">Low (0-39):</span>
                  <span className="text-gray-600 dark:text-gray-400 ml-1">{guidance.low}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderTeamInfo = () => (
    <div className="space-y-4">
      <div className={fieldClass()}>
        <label className={labelClass()} htmlFor="teamName">
          Team Name
        </label>
        <input
          id="teamName"
          type="text"
          value={formData.teamName}
          onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
          className={inputClass()}
          placeholder="Enter team name"
        />
      </div>
    </div>
  )

  const renderWeeklyRhythm = () => (
    <div className="space-y-4">
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-6">
        <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-2">Weekly Rhythm Assessment</h4>
        <p className="text-sm text-blue-700 dark:text-blue-300">
          Evaluate your team's meeting effectiveness and time management practices. This pillar measures how well your team structures their weekly work cycles, manages time in meetings, and maintains a healthy balance between planned and reactive work.
        </p>
      </div>


      <SliderInput
        label="Agenda Clarity"
        value={formData.weeklyRhythm.agendaClarity}
        onChange={(value) => setFormData({
          ...formData,
          weeklyRhythm: { ...formData.weeklyRhythm, agendaClarity: value }
        })}
        description="What percentage of meetings have clear, well-defined agendas?"
        guidance={{
          high: "90-100: All meetings have detailed agendas shared 24+ hours in advance with clear objectives",
          medium: "60-89: Most meetings have agendas, but some are vague or shared last-minute",
          low: "0-59: Many meetings lack agendas or have unclear purposes"
        }}
      />

      <SliderInput
        label="Time Management"
        value={formData.weeklyRhythm.timeManagement}
        onChange={(value) => setFormData({
          ...formData,
          weeklyRhythm: { ...formData.weeklyRhythm, timeManagement: value }
        })}
        description="How often do meetings start and end on time?"
        guidance={{
          high: "90-100: Meetings consistently start/end on time, respect calendar boundaries",
          medium: "60-89: Most meetings are punctual, occasional overruns",
          low: "0-59: Frequent late starts, meetings regularly run over time"
        }}
      />

      <SliderInput
        label="Work Balance"
        value={formData.weeklyRhythm.workBalance}
        onChange={(value) => setFormData({
          ...formData,
          weeklyRhythm: { ...formData.weeklyRhythm, workBalance: value }
        })}
        description="What percentage of work is planned vs reactive/urgent?"
        guidance={{
          high: "70-100: Most work is planned and proactive, minimal firefighting",
          medium: "40-69: Good balance of planned work with some reactive tasks",
          low: "0-39: Mostly reactive work, constant firefighting mode"
        }}
      />

      <SliderInput
        label="Right People Present"
        value={formData.weeklyRhythm.rightPeople}
        onChange={(value) => setFormData({
          ...formData,
          weeklyRhythm: { ...formData.weeklyRhythm, rightPeople: value }
        })}
        description="What percentage of meetings have the right people present?"
        guidance={{
          high: "80-100: Right stakeholders consistently present, efficient discussions",
          medium: "60-79: Most meetings have right people, occasional gaps",
          low: "0-59: Wrong people in meetings, decisions delayed or revisited"
        }}
      />
    </div>
  )

  const renderDecisionMaking = () => (
    <div className="space-y-4">
      <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg mb-6">
        <h4 className="font-medium text-purple-900 dark:text-purple-300 mb-2">Decision-Making Clarity</h4>
        <p className="text-sm text-purple-700 dark:text-purple-300">
          Assess how effectively your team makes and communicates decisions. This pillar evaluates role clarity, conflict resolution processes, decision ownership, communication quality, and decision stability to ensure your team can make effective choices that stick.
        </p>
      </div>

      <SliderInput
        label="Role Clarity"
        value={formData.decisionMaking.roleClarity}
        onChange={(value) => setFormData({
          ...formData,
          decisionMaking: { ...formData.decisionMaking, roleClarity: value }
        })}
        description="How clearly defined are decision-making roles and responsibilities?"
        guidance={{
          high: "90-100: Clear RACI matrix, everyone knows who decides what, documented processes",
          medium: "60-89: Generally clear roles, some ambiguity in edge cases",
          low: "0-59: Unclear who makes decisions, frequent confusion about authority"
        }}
      />

      <SliderInput
        label="Conflict Resolution"
        value={formData.decisionMaking.conflictResolution}
        onChange={(value) => setFormData({
          ...formData,
          decisionMaking: { ...formData.decisionMaking, conflictResolution: value }
        })}
        description="How effectively does your team resolve disagreements?"
        guidance={{
          high: "80-100: Disagreements resolved constructively, team stronger after conflict",
          medium: "50-79: Most conflicts resolved, some lingering tension occasionally",
          low: "0-49: Poor conflict resolution, disagreements fester or explode"
        }}
      />

      <SliderInput
        label="Decision Ownership"
        value={formData.decisionMaking.decisionOwnership}
        onChange={(value) => setFormData({
          ...formData,
          decisionMaking: { ...formData.decisionMaking, decisionOwnership: value }
        })}
        description="What percentage of decisions have clear, accountable owners?"
        guidance={{
          high: "90-100: Every decision has a named owner, clear accountability, follow-through tracked",
          medium: "60-89: Most decisions have owners, some ambiguity on smaller items",
          low: "0-59: Many decisions lack clear ownership, accountability gaps"
        }}
      />

      <SliderInput
        label="Communication Quality"
        value={formData.decisionMaking.communicationQuality}
        onChange={(value) => setFormData({
          ...formData,
          decisionMaking: { ...formData.decisionMaking, communicationQuality: value }
        })}
        description="How well are decisions communicated to people who weren't involved?"
        guidance={{
          high: "90-100: Decisions documented and shared promptly, context included, Q&A sessions",
          medium: "60-89: Most decisions communicated, some details missing or delayed",
          low: "0-59: Poor communication, people learn about decisions through rumors"
        }}
      />

      <SliderInput
        label="Decision Stability"
        value={formData.decisionMaking.decisionStability}
        onChange={(value) => setFormData({
          ...formData,
          decisionMaking: { ...formData.decisionMaking, decisionStability: value }
        })}
        description="How often do decisions stick without being revisited or changed?"
        guidance={{
          high: "90-100: Decisions rarely change once made, thorough upfront consideration",
          medium: "60-89: Most decisions stick, occasional revisions with good reason",
          low: "0-59: Frequent decision reversals, constant re-litigation of settled issues"
        }}
      />
    </div>
  )

  const renderHandoffQuality = () => (
    <div className="space-y-4">
      <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg mb-6">
        <h4 className="font-medium text-green-900 dark:text-green-300 mb-2">Handoff Quality</h4>
        <p className="text-sm text-green-700 dark:text-green-300">
          Evaluate how smoothly work transitions between team members and phases. This pillar measures the clarity of handoff criteria, completeness of information transfer, change management processes, feedback integration, and prevention of rework to ensure seamless collaboration.
        </p>
      </div>

      <SliderInput
        label="Ready Criteria Clarity"
        value={formData.handoffQuality.readyCriteria}
        onChange={(value) => setFormData({
          ...formData,
          handoffQuality: { ...formData.handoffQuality, readyCriteria: value }
        })}
        description="How clear are the criteria for when work is ready to hand off?"
        guidance={{
          high: "80-100: Crystal clear handoff criteria, everyone knows when work is ready",
          medium: "50-79: Generally clear criteria, occasional ambiguity",
          low: "0-49: Unclear handoff criteria, frequent confusion about readiness"
        }}
      />

      <SliderInput
        label="Handoff Completeness"
        value={formData.handoffQuality.handoffCompleteness}
        onChange={(value) => setFormData({
          ...formData,
          handoffQuality: { ...formData.handoffQuality, handoffCompleteness: value }
        })}
        description="How often do handoffs include all necessary information and context?"
        reverse={true}
        guidance={{
          high: "0-39: Handoffs consistently complete, all context and assets included",
          medium: "40-69: Most handoffs complete, occasional missing pieces",
          low: "70-100: Frequent incomplete handoffs, missing context or files"
        }}
      />

      <SliderInput
        label="Change Management"
        value={formData.handoffQuality.changeManagement}
        onChange={(value) => setFormData({
          ...formData,
          handoffQuality: { ...formData.handoffQuality, changeManagement: value }
        })}
        description="How well does your team handle mid-project requirement changes?"
        guidance={{
          high: "90-100: Structured change process, impact assessed, stakeholders aligned",
          medium: "60-89: Changes handled reasonably well, some process gaps",
          low: "0-59: Changes cause chaos, no process, frequent scope creep"
        }}
      />

      <SliderInput
        label="Feedback Integration"
        value={formData.handoffQuality.feedbackIntegration}
        onChange={(value) => setFormData({
          ...formData,
          handoffQuality: { ...formData.handoffQuality, feedbackIntegration: value }
        })}
        description="How effectively is feedback incorporated into the work?"
        guidance={{
          high: "90-100: Feedback systematically collected, prioritized, and integrated",
          medium: "60-89: Most feedback addressed, some items fall through cracks",
          low: "0-59: Feedback ignored or poorly integrated, defensive responses"
        }}
      />

      <SliderInput
        label="Rework Prevention"
        value={formData.handoffQuality.reworkPrevention}
        onChange={(value) => setFormData({
          ...formData,
          handoffQuality: { ...formData.handoffQuality, reworkPrevention: value }
        })}
        description="How often do handoffs result in significant rework?"
        reverse={true}
        guidance={{
          high: "0-39: Rare rework needed, thorough upfront alignment",
          medium: "40-69: Occasional rework, usually minor adjustments",
          low: "70-100: Frequent major rework, poor initial understanding"
        }}
      />
    </div>
  )

  const renderAdaptability = () => (
    <div className="space-y-4">
      <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg mb-6">
        <h4 className="font-medium text-orange-900 dark:text-orange-300 mb-2">Adaptability to Priority Shifts</h4>
        <p className="text-sm text-orange-700 dark:text-orange-300">
          Assess how well your team handles changing priorities and maintains effectiveness. This pillar evaluates pivot speed, change communication, ritual resilience, and quality maintenance to measure how your team adapts to shifting business needs while preserving core processes and standards.
        </p>
      </div>

      <SliderInput
        label="Pivot Speed"
        value={formData.adaptability.pivotSpeed}
        onChange={(value) => setFormData({
          ...formData,
          adaptability: { ...formData.adaptability, pivotSpeed: value }
        })}
        description="How quickly can your team pivot when priorities change?"
        guidance={{
          high: "90-100: Can pivot within 1-2 days, minimal disruption to workflow",
          medium: "60-89: Pivot within a week, some adjustment time needed",
          low: "0-59: Takes weeks to change direction, significant workflow disruption"
        }}
      />

      <SliderInput
        label="Change Communication"
        value={formData.adaptability.changeCommunication}
        onChange={(value) => setFormData({
          ...formData,
          adaptability: { ...formData.adaptability, changeCommunication: value }
        })}
        description="How well does your team communicate during priority shifts?"
        guidance={{
          high: "90-100: Proactive communication, clear rationale, regular updates during transitions",
          medium: "60-89: Good communication, some gaps during busy transition periods",
          low: "0-59: Poor communication, team learns about changes through confusion"
        }}
      />

      <SliderInput
        label="Ritual Resilience"
        value={formData.adaptability.ritualResilience}
        onChange={(value) => setFormData({
          ...formData,
          adaptability: { ...formData.adaptability, ritualResilience: value }
        })}
        description="What percentage of team rituals remain effective during changes?"
        guidance={{
          high: "90-100: Core rituals adapt and remain valuable, flexible processes",
          medium: "60-89: Most rituals survive changes, some temporary disruption",
          low: "0-59: Rituals break down during change, processes become ineffective"
        }}
      />

      <SliderInput
        label="Quality Maintenance"
        value={formData.adaptability.qualityMaintenance}
        onChange={(value) => setFormData({
          ...formData,
          adaptability: { ...formData.adaptability, qualityMaintenance: value }
        })}
        description="How well does your team maintain quality during rapid changes?"
        guidance={{
          high: "90-100: Quality standards maintained even under pressure, systematic approach",
          medium: "60-89: Generally maintain quality, some compromises during crunch time",
          low: "0-59: Quality suffers during changes, corners cut to meet deadlines"
        }}
      />
    </div>
  )

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0: return renderTeamInfo()
      case 1: return renderWeeklyRhythm()
      case 2: return renderDecisionMaking()
      case 3: return renderHandoffQuality()
      case 4: return renderAdaptability()
      default: return null
    }
  }

  const handleSubmit = () => {
    if (!formData.teamName.trim()) {
      alert('Please enter a team name')
      return
    }
    onSubmit(formData)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={cardClass({ className: 'max-w-4xl w-full max-h-[90vh] overflow-hidden !p-0' })}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50 mb-4">{isEditing ? 'Edit Team Audit' : 'New Team Audit'}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center space-x-4">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center">
                <button
                  onClick={() => setCurrentStep(index)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium cursor-pointer transition-colors duration-200 hover:opacity-80 ${
                    index === currentStep
                      ? 'bg-[var(--of-bg-brand)] text-white'
                      : index < currentStep
                      ? 'bg-[var(--of-border-strong)] text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {index + 1}
                </button>
                <span
                  className={`ml-2 text-sm font-medium ${
                    index === currentStep ? 'text-gray-700 dark:text-gray-200' : 'text-gray-500 dark:text-gray-500'
                  }`}
                >
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-600 ml-4" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <div className="px-6 py-6 overflow-y-auto max-h-[60vh]">
          {renderCurrentStep()}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-between">
          <button
            onClick={onClose}
            className={buttonClass({ variant: 'ghost', size: 'md' })}
          >
            Cancel
          </button>

          <div className="flex space-x-3">
            {currentStep > 0 && (
              <button
                onClick={() => setCurrentStep(currentStep - 1)}
                className={buttonClass({ variant: 'secondary', size: 'md' })}
              >
                Previous
              </button>
            )}

            {currentStep < steps.length - 1 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                className={buttonClass({ variant: 'primary', size: 'md' })}
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className={buttonClass({ variant: 'primary', size: 'md' })}
              >
                <Save className="w-4 h-4" />
                {isEditing ? 'Update Audit' : 'Save Audit'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuditForm

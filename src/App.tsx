import { useState, useEffect } from 'react'
import { Users, Target, TrendingUp, Calendar, CheckCircle, Clock, AlertCircle, BarChart3, Save, Lock, Edit2, Trash2, Download, FileText } from 'lucide-react'
import AuditForm, { type AuditFormData } from './components/AuditForm'
import { GoogleAuth } from './components/GoogleAuth'
import { apiService, type UserData } from './utils/api'
import './App.css'

interface Team {
  id: string
  name: string
  lastAudit?: string
  lastEdit?: string
  data: AuditFormData
  userId?: string // Google user ID who owns this team
}

interface GoogleUser {
  id: string
  name: string
  email: string
  picture: string
}


function App() {
  const [showAuditForm, setShowAuditForm] = useState(false)
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)
  const [currentUser, setCurrentUser] = useState<GoogleUser | null>(null)
  // Default weights with decision-making bias
  const [customWeights, setCustomWeights] = useState({
    weeklyRhythm: 25,
    decisionMaking: 30,
    handoffQuality: 25,
    adaptability: 20
  })
  const [showWeightCustomizer, setShowWeightCustomizer] = useState(false)
  const [weightsConfirmed, setWeightsConfirmed] = useState(false)
  const [confirmedWeights, setConfirmedWeights] = useState({
    weeklyRhythm: 25,
    decisionMaking: 30,
    handoffQuality: 25,
    adaptability: 20
  })
  const [weightValidationMessage, setWeightValidationMessage] = useState('')

  const [teams, setTeams] = useState<Team[]>([
    {
      id: '1',
      name: 'Design Systems',
      lastEdit: '2025-01-15',
      data: {
        teamName: 'Design Systems',
        weeklyRhythm: {
          agendaClarity: 80,
          timeManagement: 70,
          workBalance: 60,
          rightPeople: 90
        },
        decisionMaking: {
          roleClarity: 80,
          conflictResolution: 70,
          decisionOwnership: 90,
          communicationQuality: 80,
          decisionStability: 80
        },
        handoffQuality: {
          readyCriteria: 70,
          handoffCompleteness: 80,
          changeManagement: 60,
          feedbackIntegration: 70,
          reworkPrevention: 80
        },
        adaptability: {
          pivotSpeed: 60,
          changeCommunication: 70,
          ritualResilience: 80,
          qualityMaintenance: 90
        }
      }
    },
    {
      id: '2',
      name: 'Product Design Team',
      lastAudit: '2024-01-12',
      lastEdit: '2025-01-10',
      data: {
        teamName: 'Product Design Team',
        weeklyRhythm: {
          agendaClarity: 70,
          timeManagement: 60,
          workBalance: 70,
          rightPeople: 80
        },
        decisionMaking: {
          roleClarity: 70,
          conflictResolution: 60,
          decisionOwnership: 70,
          communicationQuality: 70,
          decisionStability: 70
        },
        handoffQuality: {
          readyCriteria: 70,
          handoffCompleteness: 60,
          changeManagement: 70,
          feedbackIntegration: 60,
          reworkPrevention: 70
        },
        adaptability: {
          pivotSpeed: 80,
          changeCommunication: 70,
          ritualResilience: 70,
          qualityMaintenance: 80
        }
      }
    },
    {
      id: '3',
      name: 'Research Team',
      lastAudit: '2024-01-10',
      lastEdit: '2025-01-08',
      data: {
        teamName: 'Research Team',
        weeklyRhythm: {
          agendaClarity: 90,
          timeManagement: 80,
          workBalance: 90,
          rightPeople: 80
        },
        decisionMaking: {
          roleClarity: 90,
          conflictResolution: 80,
          decisionOwnership: 90,
          communicationQuality: 80,
          decisionStability: 90
        },
        handoffQuality: {
          readyCriteria: 80,
          handoffCompleteness: 90,
          changeManagement: 80,
          feedbackIntegration: 90,
          reworkPrevention: 80
        },
        adaptability: {
          pivotSpeed: 70,
          changeCommunication: 80,
          ritualResilience: 90,
          qualityMaintenance: 80
        }
      }
    }
  ])

  const calculateWeeklyRhythmScore = (teamData: AuditFormData): number => {
    return Math.round(
      (teamData.weeklyRhythm.agendaClarity * 0.25) +
      (teamData.weeklyRhythm.timeManagement * 0.25) +
      (teamData.weeklyRhythm.workBalance * 0.25) +
      (teamData.weeklyRhythm.rightPeople * 0.25)
    )
  }

  const calculateDecisionMakingScore = (teamData: AuditFormData): number => {
    return Math.round(
      (teamData.decisionMaking.roleClarity * 0.2) +
      (teamData.decisionMaking.conflictResolution * 0.2) +
      (teamData.decisionMaking.decisionOwnership * 0.2) +
      (teamData.decisionMaking.communicationQuality * 0.2) +
      (teamData.decisionMaking.decisionStability * 0.2)
    )
  }

  const calculateHandoffQualityScore = (teamData: AuditFormData): number => {
    return Math.round(
      (teamData.handoffQuality.readyCriteria * 0.2) +
      (teamData.handoffQuality.handoffCompleteness * 0.2) +
      (teamData.handoffQuality.changeManagement * 0.2) +
      (teamData.handoffQuality.feedbackIntegration * 0.2) +
      (teamData.handoffQuality.reworkPrevention * 0.2)
    )
  }

  const calculateAdaptabilityScore = (teamData: AuditFormData): number => {
    return Math.round(
      (teamData.adaptability.pivotSpeed * 0.25) +
      (teamData.adaptability.changeCommunication * 0.25) +
      (teamData.adaptability.ritualResilience * 0.25) +
      (teamData.adaptability.qualityMaintenance * 0.25)
    )
  }

  const calculateTeamOverallScore = (teamData: AuditFormData): number => {
    const pillarScores = {
      weeklyRhythm: calculateWeeklyRhythmScore(teamData),
      decisionMaking: calculateDecisionMakingScore(teamData),
      handoffQuality: calculateHandoffQualityScore(teamData),
      adaptability: calculateAdaptabilityScore(teamData)
    }
    // Use confirmed weights if available, otherwise use current custom weights
    const activeWeights = weightsConfirmed ? confirmedWeights : customWeights
    return Math.round(
      (pillarScores.weeklyRhythm * activeWeights.weeklyRhythm / 100) +
      (pillarScores.decisionMaking * activeWeights.decisionMaking / 100) +
      (pillarScores.handoffQuality * activeWeights.handoffQuality / 100) +
      (pillarScores.adaptability * activeWeights.adaptability / 100)
    )
  }

  const resetWeights = () => {
    setCustomWeights({
      weeklyRhythm: 25,
      decisionMaking: 30,
      handoffQuality: 25,
      adaptability: 20
    })
    setWeightsConfirmed(false)
  }

  const confirmWeights = () => {
    const total = Object.values(customWeights).reduce((sum, val) => sum + val, 0)
    
    if (total !== 100) {
      setWeightValidationMessage(`Please adjust your weights to total 100%. Current total is ${total}%.`)
      setTimeout(() => setWeightValidationMessage(''), 5000) // Clear message after 5 seconds
      return
    }
    
    setWeightValidationMessage('')
    setConfirmedWeights({ ...customWeights })
    setWeightsConfirmed(true)
  }

  const editWeights = () => {
    setWeightsConfirmed(false)
  }

  const handleWeightChange = (pillar: keyof typeof customWeights, value: number) => {
    setCustomWeights(prev => ({
      ...prev,
      [pillar]: value
    }))
  }

  // Helper function to get score color
  const getScoreColor = (score: number) => {
    if (score >= 70) return 'bg-green-100 text-green-800'
    if (score >= 40) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  // Helper function to get quarterly score for a team
  const getQuarterlyScore = (team: Team, quarter: number, year: number = new Date().getFullYear()) => {
    // Define quarter date ranges
    const quarters = {
      1: { start: `${year}-01-01`, end: `${year}-03-31` },
      2: { start: `${year}-04-01`, end: `${year}-06-30` },
      3: { start: `${year}-07-01`, end: `${year}-09-30` },
      4: { start: `${year}-10-01`, end: `${year}-12-31` }
    }

    const quarterRange = quarters[quarter as keyof typeof quarters]
    if (!quarterRange) return null

    // Check if team has an edit in this quarter
    const lastEdit = team.lastEdit || team.lastAudit
    if (!lastEdit) return null

    // Check if the last edit falls within the quarter
    if (lastEdit >= quarterRange.start && lastEdit <= quarterRange.end) {
      return calculateTeamOverallScore(team.data)
    }

    return null
  }

  const getScoreIcon = (score: number) => {
    if (score >= 70) return <CheckCircle className="w-4 h-4" />
    if (score >= 40) return <Clock className="w-4 h-4" />
    return <AlertCircle className="w-4 h-4" />
  }

  // Authentication handlers
  const handleSignIn = async (user: GoogleUser) => {
    setCurrentUser(user)
    try {
      // Load user's data from R2 storage
      const userData = await apiService.getUserData(user.id)
      setTeams(userData.teams)
      setCustomWeights(userData.customWeights)
      setConfirmedWeights(userData.customWeights)
    } catch (error) {
      console.error('Error loading user data:', error)
      // Fallback to localStorage for backward compatibility
      const savedTeams = localStorage.getItem(`teams_${user.id}`)
      if (savedTeams) {
        setTeams(JSON.parse(savedTeams))
      } else {
        setTeams([])
      }
    }
  }

  const handleSignOut = () => {
    setCurrentUser(null)
    setTeams([])
  }

  const handleDeleteAccount = async (userId: string) => {
    try {
      await apiService.deleteUserData(userId)
      // Also clear localStorage
      localStorage.removeItem(`teams_${userId}`)
      setCurrentUser(null)
      setTeams([])
      alert('Account deleted successfully')
    } catch (error) {
      console.error('Error deleting account:', error)
      alert('Failed to delete account. Please try again.')
    }
  }

  // Auto-save user data to R2 storage
  const saveUserData = async (updatedTeams?: Team[]) => {
    if (!currentUser) return
    
    const userData: UserData = {
      userId: currentUser.id,
      teams: updatedTeams || teams,
      customWeights: confirmedWeights,
      lastUpdated: new Date().toISOString()
    }
    
    try {
      await apiService.debouncedSave(userData)
      // Also save to localStorage as backup
      localStorage.setItem(`teams_${currentUser.id}`, JSON.stringify(userData.teams))
    } catch (error) {
      console.error('Error saving user data:', error)
      // Fallback to localStorage only
      localStorage.setItem(`teams_${currentUser.id}`, JSON.stringify(userData.teams))
    }
  }

  // Auto-save whenever teams or weights change
  useEffect(() => {
    if (currentUser && teams.length > 0) {
      saveUserData()
    }
  }, [teams, confirmedWeights, currentUser])

  const handleAuditSubmit = (auditData: AuditFormData) => {
    const currentDate = new Date().toISOString().split('T')[0]
    
    if (editingTeam) {
      // Update existing team
      const updatedTeam: Team = {
        id: editingTeam.id,
        name: auditData.teamName,
        lastAudit: editingTeam.lastAudit || currentDate,
        lastEdit: currentDate,
        data: auditData,
        userId: currentUser?.id
      }
      const updatedTeams = teams.map(team => team.id === editingTeam.id ? updatedTeam : team)
      setTeams(updatedTeams)
      saveUserData(updatedTeams)
      setEditingTeam(null)
    } else {
      // Add new team
      const newTeam: Team = {
        id: Date.now().toString(),
        name: auditData.teamName,
        lastAudit: currentDate,
        lastEdit: currentDate,
        data: auditData,
        userId: currentUser?.id
      }
      const updatedTeams = [...teams, newTeam]
      setTeams(updatedTeams)
      saveUserData(updatedTeams)
    }
    setShowAuditForm(false)
  }

  const handleEditTeam = (team: Team) => {
    setEditingTeam(team)
    setShowAuditForm(true)
  }

  const handleDeleteTeam = (teamId: string) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      const updatedTeams = teams.filter(team => team.id !== teamId)
      setTeams(updatedTeams)
      saveUserData(updatedTeams)
    }
  }

  const handleCloseAuditForm = () => {
    setShowAuditForm(false)
    setEditingTeam(null)
  }

  // Export functions
  const exportToPDF = async () => {
    try {
      const { default: html2canvas } = await import('html2canvas')
      const { jsPDF } = await import('jspdf')
      
      const element = document.querySelector('.team-scores-table') as HTMLElement
      if (!element) return
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('l', 'mm', 'a4') // landscape orientation
      
      const imgWidth = 297 // A4 landscape width in mm
      const pageHeight = 210 // A4 landscape height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      
      let position = 0
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }
      
      pdf.save('team-ritual-health-scores.pdf')
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('Error exporting PDF. Please try again.')
    }
  }

  const exportToCSV = () => {
    const headers = [
      'Team',
      'Q1',
      'Q2', 
      'Q3',
      'Q4',
      'Overall Score',
      'Weekly Rhythm',
      'Decision Making',
      'Handoff Quality',
      'Adaptability',
      'Last Edit'
    ]
    
    const csvData = teams.map(team => [
      team.name,
      getQuarterlyScore(team, 1) || '-',
      getQuarterlyScore(team, 2) || '-',
      getQuarterlyScore(team, 3) || '-',
      getQuarterlyScore(team, 4) || '-',
      calculateTeamOverallScore(team.data),
      calculateWeeklyRhythmScore(team.data),
      calculateDecisionMakingScore(team.data),
      calculateHandoffQualityScore(team.data),
      calculateAdaptabilityScore(team.data),
      team.lastEdit || team.lastAudit || 'Never'
    ])
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'team-ritual-health-scores.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 w-full">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-[#8F1F57] rounded flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <div className="text-left">
                <h1 className="text-2xl font-bold text-gray-900">Team Ritual Audit</h1>
                <p className="text-sm text-gray-600">Process health monitoring for design teams</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {currentUser && (
                <>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={exportToPDF}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </button>
                    <button
                      onClick={exportToCSV}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Export CSV
                    </button>
                  </div>
                  <button 
                    onClick={() => setShowAuditForm(true)}
                    className="bg-[#8F1F57] text-white px-4 py-2 rounded-md hover:bg-[#7A1A4C] focus:outline-none focus:ring-2 focus:ring-[#8F1F57] focus:ring-offset-2 transition-all duration-200 font-medium shadow-sm hover:shadow-md text-sm flex items-center gap-2"
                  >
                    New Audit
                  </button>
                </>
              )}
              
              {/* Google Authentication - moved to far right */}
              <GoogleAuth onSignIn={handleSignIn} onSignOut={handleSignOut} onDeleteAccount={handleDeleteAccount} />
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-1 py-8">
        {!currentUser ? (
          /* Unauthenticated State */
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
              <div className="mb-6">
                <div className="h-16 w-16 bg-[#8F1F57] rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Team Ritual Audit</h2>
                <p className="text-lg text-gray-600 mb-6">
                  Monitor and improve your design team's process health with data-driven insights.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="text-center">
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Track Teams</h3>
                  <p className="text-sm text-gray-600">Monitor multiple teams and their ritual health</p>
                </div>
                <div className="text-center">
                  <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Target className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Health Scores</h3>
                  <p className="text-sm text-gray-600">Get actionable insights with scoring methodology</p>
                </div>
                <div className="text-center">
                  <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Track Progress</h3>
                  <p className="text-sm text-gray-600">Monitor improvements over time</p>
                </div>
                <div className="text-center">
                  <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Calendar className="w-6 h-6 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Save & Export</h3>
                  <p className="text-sm text-gray-600">Keep your data safe and shareable</p>
                </div>
              </div>
              <p className="text-gray-600 mb-4">
                Sign in with Google to start tracking your team's ritual health and save your progress.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 p-6">
            <div className="flex items-center">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Teams Tracked</p>
                <p className="text-2xl font-bold text-gray-900">{teams.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 p-6">
            <div className="flex items-center">
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Avg Health Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {teams.length > 0 ? Math.round(teams.reduce((acc, team) => acc + calculateTeamOverallScore(team.data), 0) / teams.length) : 0}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 p-6">
            <div className="flex items-center">
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">High Performers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {teams.filter(team => calculateTeamOverallScore(team.data) >= 70).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 p-6">
            <div className="flex items-center">
              <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Last Updated</p>
                <p className="text-2xl font-bold text-gray-900">Today</p>
              </div>
            </div>
          </div>
        </div>

        {/* Methodology Reference */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Scoring Methodology</h2>
            <p className="text-sm text-gray-500">How team ritual health scores are calculated</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Score Interpretation */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 text-left">Score Interpretation</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-gray-600 text-left"><strong>70-100:</strong> High Performance - Effective rituals, minimal friction</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-gray-600 text-left"><strong>40-69:</strong> Needs Attention - Some process gaps, room for improvement</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-gray-600 text-left"><strong>0-39:</strong> Critical Issues - Significant process breakdowns</span>
                  </div>
                </div>
              </div>

              {/* Assessment Approach - Manual Input */}
              <div className="border-l border-gray-200 pl-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 text-left">Manual Input</h3>
                <div className="text-sm text-gray-600 text-left">
                  Teams self-assess using guided sliders with detailed scoring criteria for consistency
                </div>
              </div>

              {/* Assessment Approach - Reverse Scoring */}
              <div className="border-l border-gray-200 pl-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 text-left">Reverse Scoring</h3>
                <div className="text-sm text-gray-600 text-left">
                  Some metrics (handoff completeness, rework) are reverse-scored where lower values indicate better performance
                </div>
              </div>

              {/* Assessment Approach - Weighted Algorithm */}
              <div className="border-l border-gray-200 pl-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-900 text-left">Weighted Algorithm</h3>
                  <button
                    onClick={() => setShowWeightCustomizer(!showWeightCustomizer)}
                    className="text-xs text-[#8F1F57] hover:text-[#7A1A4C] font-medium"
                  >
                    {showWeightCustomizer ? 'Hide' : 'Customize'}
                  </button>
                </div>
                <div className="text-sm text-gray-600 text-left">
                  Final scores combine pillar results using weighted averages that emphasize decision-making ({weightsConfirmed ? confirmedWeights.decisionMaking : customWeights.decisionMaking}%) as the highest priority
                  {weightsConfirmed && (
                    <div className="flex items-center mt-1 text-green-600">
                      <Lock className="w-3 h-3 mr-1" />
                      <span className="text-xs font-medium">Weights Confirmed</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Weight Customizer */}
            {showWeightCustomizer && (
              <div className={`mt-4 p-4 rounded-lg border ${weightsConfirmed ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-semibold text-gray-900">Customize Pillar Weights</h4>
                    {weightsConfirmed && (
                      <div className="flex items-center text-green-600">
                        <Lock className="w-4 h-4 mr-1" />
                        <span className="text-xs font-medium">Confirmed</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">Total: {Object.values(customWeights).reduce((a, b) => a + b, 0)}%</span>
                    {!weightsConfirmed ? (
                      <button
                        onClick={resetWeights}
                        className="text-xs text-gray-600 hover:text-gray-800 font-medium"
                      >
                        Reset to Default
                      </button>
                    ) : (
                      <button
                        onClick={editWeights}
                        className="text-xs text-[#8F1F57] hover:text-[#7A1A4C] font-medium"
                      >
                        Edit Weights
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-blue-900 mb-2">Weekly Rhythm</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={customWeights.weeklyRhythm}
                        onChange={(e) => handleWeightChange('weeklyRhythm', parseInt(e.target.value) || 0)}
                        disabled={weightsConfirmed}
                        className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 ${
                          weightsConfirmed 
                            ? 'border-green-200 bg-green-50 text-green-700 cursor-not-allowed' 
                            : 'border-blue-200 focus:ring-blue-500 focus:border-blue-500'
                        }`}
                        placeholder="0"
                      />
                      <span className={`absolute right-3 top-2 text-xs font-medium ${
                        weightsConfirmed ? 'text-green-600' : 'text-blue-600'
                      }`}>%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-purple-900 mb-2">Decision Making</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={customWeights.decisionMaking}
                        onChange={(e) => handleWeightChange('decisionMaking', parseInt(e.target.value) || 0)}
                        disabled={weightsConfirmed}
                        className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 ${
                          weightsConfirmed 
                            ? 'border-green-200 bg-green-50 text-green-700 cursor-not-allowed' 
                            : 'border-purple-200 focus:ring-purple-500 focus:border-purple-500'
                        }`}
                        placeholder="0"
                      />
                      <span className={`absolute right-3 top-2 text-xs font-medium ${
                        weightsConfirmed ? 'text-green-600' : 'text-purple-600'
                      }`}>%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-green-900 mb-2">Handoff Quality</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={customWeights.handoffQuality}
                        onChange={(e) => handleWeightChange('handoffQuality', parseInt(e.target.value) || 0)}
                        disabled={weightsConfirmed}
                        className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 ${
                          weightsConfirmed 
                            ? 'border-green-200 bg-green-50 text-green-700 cursor-not-allowed' 
                            : 'border-green-200 focus:ring-green-500 focus:border-green-500'
                        }`}
                        placeholder="0"
                      />
                      <span className={`absolute right-3 top-2 text-xs font-medium ${
                        weightsConfirmed ? 'text-green-600' : 'text-green-600'
                      }`}>%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-orange-900 mb-2">Adaptability</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={customWeights.adaptability}
                        onChange={(e) => handleWeightChange('adaptability', parseInt(e.target.value) || 0)}
                        disabled={weightsConfirmed}
                        className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 ${
                          weightsConfirmed 
                            ? 'border-green-200 bg-green-50 text-green-700 cursor-not-allowed' 
                            : 'border-orange-200 focus:ring-orange-500 focus:border-orange-500'
                        }`}
                        placeholder="0"
                      />
                      <span className={`absolute right-3 top-2 text-xs font-medium ${
                        weightsConfirmed ? 'text-green-600' : 'text-orange-600'
                      }`}>%</span>
                    </div>
                  </div>
                </div>
                {weightValidationMessage && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-center">
                      <AlertCircle className="w-4 h-4 text-red-500 mr-2" />
                      <span className="text-sm text-red-700">{weightValidationMessage}</span>
                    </div>
                  </div>
                )}
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    {weightsConfirmed 
                      ? 'Weights are confirmed and locked. Click "Edit Weights" to make changes.' 
                      : `Enter percentage weights for each pillar. Total: ${Object.values(customWeights).reduce((a, b) => a + b, 0)}%`}
                  </div>
                  {!weightsConfirmed && (
                    <button
                      onClick={confirmWeights}
                      className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors bg-[#8F1F57] text-white hover:bg-[#7A1A4C] focus:outline-none focus:ring-2 focus:ring-[#8F1F57]"
                    >
                      <Save className="w-3 h-3 mr-1" />
                      Confirm Weights
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Assessment Criteria */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Assessment Criteria by Pillar</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Weekly Rhythm */}
                <div>
                  <div className="mb-2">
                    <div className="font-bold text-gray-900 text-sm text-left">Weekly Rhythm ({weightsConfirmed ? confirmedWeights.weeklyRhythm : customWeights.weeklyRhythm}%)</div>
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="text-left">• Agenda clarity</div>
                    <div className="text-left">• Time management</div>
                    <div className="text-left">• Work balance (planned vs reactive)</div>
                    <div className="text-left">• Right people present</div>
                  </div>
                </div>

                {/* Decision Making */}
                <div>
                  <div className="mb-2">
                    <div className="font-bold text-gray-900 text-sm text-left">Decision Making ({weightsConfirmed ? confirmedWeights.decisionMaking : customWeights.decisionMaking}%)</div>
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="text-left">• Role clarity</div>
                    <div className="text-left">• Conflict resolution</div>
                    <div className="text-left">• Decision ownership</div>
                    <div className="text-left">• Communication quality</div>
                    <div className="text-left">• Decision stability</div>
                  </div>
                </div>

                {/* Handoff Quality */}
                <div>
                  <div className="mb-2">
                    <div className="font-bold text-gray-900 text-sm text-left">Handoff Quality ({weightsConfirmed ? confirmedWeights.handoffQuality : customWeights.handoffQuality}%)</div>
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="text-left">• Ready criteria clarity</div>
                    <div className="text-left">• Handoff completeness</div>
                    <div className="text-left">• Change management</div>
                    <div className="text-left">• Feedback integration</div>
                    <div className="text-left">• Rework prevention</div>
                  </div>
                </div>

                {/* Adaptability */}
                <div>
                  <div className="mb-2">
                    <div className="font-bold text-gray-900 text-sm text-left">Adaptability ({weightsConfirmed ? confirmedWeights.adaptability : customWeights.adaptability}%)</div>
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="text-left">• Pivot speed</div>
                    <div className="text-left">• Change communication</div>
                    <div className="text-left">• Ritual resilience</div>
                    <div className="text-left">• Quality maintenance</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Team Comparison Table */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 team-scores-table">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Team Ritual Health Scores</h2>
            <p className="text-sm text-gray-500">Monitor process effectiveness across design teams</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white rounded-lg overflow-hidden shadow-sm">
              <thead>
                <tr>
                  <th rowSpan={2} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 border-r border-gray-200">Team</th>
                  <th colSpan={4} className="px-6 py-2 text-center text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100 border-b border-gray-300">Quarterly History</th>
                  <th colSpan={5} className="px-6 py-2 text-center text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100 border-b border-gray-300">Current Score</th>
                  <th rowSpan={2} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 border-l border-gray-200">Last Edit</th>
                  <th rowSpan={2} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">Actions</th>
                </tr>
                <tr>
                  <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 w-16">Q1</th>
                  <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 w-16">Q2</th>
                  <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 w-16">Q3</th>
                  <th className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 border-r border-gray-200 w-16">Q4</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">Overall</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">Weekly Rhythm</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">Decision Making</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">Handoff Quality</th>
                  <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50 border-r border-gray-200">Adaptability</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr key={team.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-left border-r border-gray-200">
                      {team.name}
                    </td>
                    {/* Q1 Column */}
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {getQuarterlyScore(team, 1) ? (
                        <span className={`inline-flex items-center justify-center w-8 h-6 rounded text-xs font-medium ${getScoreColor(getQuarterlyScore(team, 1)!)}`}>
                          {getQuarterlyScore(team, 1)}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    {/* Q2 Column */}
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {getQuarterlyScore(team, 2) ? (
                        <span className={`inline-flex items-center justify-center w-8 h-6 rounded text-xs font-medium ${getScoreColor(getQuarterlyScore(team, 2)!)}`}>
                          {getQuarterlyScore(team, 2)}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    {/* Q3 Column */}
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {getQuarterlyScore(team, 3) ? (
                        <span className={`inline-flex items-center justify-center w-8 h-6 rounded text-xs font-medium ${getScoreColor(getQuarterlyScore(team, 3)!)}`}>
                          {getQuarterlyScore(team, 3)}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    {/* Q4 Column */}
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 text-center border-r border-gray-200">
                      {getQuarterlyScore(team, 4) ? (
                        <span className={`inline-flex items-center justify-center w-8 h-6 rounded text-xs font-medium ${getScoreColor(getQuarterlyScore(team, 4)!)}`}>
                          {getQuarterlyScore(team, 4)}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center justify-center">
                        {getScoreIcon(calculateTeamOverallScore(team.data))}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreColor(calculateTeamOverallScore(team.data))}`}>
                          <span className="ml-1">{calculateTeamOverallScore(team.data)}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center justify-center">
                        {getScoreIcon(calculateWeeklyRhythmScore(team.data))}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreColor(calculateWeeklyRhythmScore(team.data))}`}>
                          <span className="ml-1">{calculateWeeklyRhythmScore(team.data)}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center justify-center">
                        {getScoreIcon(calculateDecisionMakingScore(team.data))}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreColor(calculateDecisionMakingScore(team.data))}`}>
                          <span className="ml-1">{calculateDecisionMakingScore(team.data)}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center justify-center">
                        {getScoreIcon(calculateHandoffQualityScore(team.data))}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreColor(calculateHandoffQualityScore(team.data))}`}>
                          <span className="ml-1">{calculateHandoffQualityScore(team.data)}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-200">
                      <div className="flex items-center justify-center">
                        {getScoreIcon(calculateAdaptabilityScore(team.data))}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getScoreColor(calculateAdaptabilityScore(team.data))}`}>
                          <span className="ml-1">{calculateAdaptabilityScore(team.data)}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 text-center border-l border-gray-200">
                      {team.lastEdit || team.lastAudit || 'Never'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleEditTeam(team)}
                          className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200"
                        >
                          <Edit2 className="w-3 h-3 mr-1" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTeam(team.id)}
                          className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </div>
      
      {/* Audit Form Modal */}
      {showAuditForm && (
        <AuditForm
          onSubmit={handleAuditSubmit}
          onClose={handleCloseAuditForm}
          initialData={editingTeam?.data || undefined}
          isEditing={!!editingTeam}
        />
      )}
    </div>
  )
}

export default App

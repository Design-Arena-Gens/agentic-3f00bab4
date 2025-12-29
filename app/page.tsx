'use client'

import { useState } from 'react'
import { Send, Users, MessageSquare, Clock, CheckCircle, AlertCircle, Settings, UserPlus } from 'lucide-react'

interface Campaign {
  id: string
  name: string
  message: string
  targetUsers: string[]
  status: 'draft' | 'running' | 'paused' | 'completed'
  sent: number
  total: number
  createdAt: Date
}

export default function Home() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [showNewCampaign, setShowNewCampaign] = useState(false)
  const [campaignName, setCampaignName] = useState('')
  const [message, setMessage] = useState('')
  const [targetUsers, setTargetUsers] = useState('')
  const [delay, setDelay] = useState(5)
  const [runningCampaigns, setRunningCampaigns] = useState<Set<string>>(new Set())

  const createCampaign = () => {
    if (!campaignName || !message || !targetUsers) {
      alert('Please fill in all fields')
      return
    }

    const users = targetUsers.split('\n').filter(u => u.trim())
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      name: campaignName,
      message: message,
      targetUsers: users,
      status: 'draft',
      sent: 0,
      total: users.length,
      createdAt: new Date()
    }

    setCampaigns([newCampaign, ...campaigns])
    setCampaignName('')
    setMessage('')
    setTargetUsers('')
    setShowNewCampaign(false)
  }

  const startCampaign = (campaignId: string) => {
    setCampaigns(campaigns.map(c =>
      c.id === campaignId ? { ...c, status: 'running' as const } : c
    ))
    setRunningCampaigns(new Set(runningCampaigns).add(campaignId))

    // Simulate sending messages
    simulateSending(campaignId)
  }

  const simulateSending = (campaignId: string) => {
    const campaign = campaigns.find(c => c.id === campaignId)
    if (!campaign) return

    let sent = campaign.sent
    const interval = setInterval(() => {
      sent++
      setCampaigns(campaigns =>
        campaigns.map(c => {
          if (c.id === campaignId) {
            if (sent >= c.total) {
              clearInterval(interval)
              setRunningCampaigns(prev => {
                const newSet = new Set(prev)
                newSet.delete(campaignId)
                return newSet
              })
              return { ...c, sent, status: 'completed' as const }
            }
            return { ...c, sent }
          }
          return c
        })
      )
    }, delay * 1000)
  }

  const pauseCampaign = (campaignId: string) => {
    setCampaigns(campaigns.map(c =>
      c.id === campaignId ? { ...c, status: 'paused' as const } : c
    ))
    setRunningCampaigns(prev => {
      const newSet = new Set(prev)
      newSet.delete(campaignId)
      return newSet
    })
  }

  const deleteCampaign = (campaignId: string) => {
    setCampaigns(campaigns.filter(c => c.id !== campaignId))
  }

  const getStatusColor = (status: Campaign['status']) => {
    switch (status) {
      case 'draft': return 'bg-gray-500'
      case 'running': return 'bg-green-500'
      case 'paused': return 'bg-yellow-500'
      case 'completed': return 'bg-blue-500'
    }
  }

  const getStatusIcon = (status: Campaign['status']) => {
    switch (status) {
      case 'draft': return <Settings className="w-4 h-4" />
      case 'running': return <Send className="w-4 h-4 animate-pulse" />
      case 'paused': return <AlertCircle className="w-4 h-4" />
      case 'completed': return <CheckCircle className="w-4 h-4" />
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-900 dark:to-pink-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="instagram-gradient p-3 rounded-2xl shadow-lg">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Instagram Auto DM
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300 ml-16">
            Automate your Instagram direct messaging campaigns
          </p>
          <div className="ml-16 mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Educational Tool:</strong> This is a demonstration of how auto-DM systems work.
              Using automated tools on Instagram may violate their Terms of Service. This simulates the functionality for learning purposes only.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Users className="w-6 h-6 text-purple-600 dark:text-purple-300" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Campaigns</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{campaigns.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <Send className="w-6 h-6 text-green-600 dark:text-green-300" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Messages Sent</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {campaigns.reduce((acc, c) => acc + c.sent, 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <CheckCircle className="w-6 h-6 text-blue-600 dark:text-blue-300" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {campaigns.filter(c => c.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600 dark:text-orange-300" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Running</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {campaigns.filter(c => c.status === 'running').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* New Campaign Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowNewCampaign(!showNewCampaign)}
            className="instagram-gradient text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 font-semibold"
          >
            <UserPlus className="w-5 h-5" />
            Create New Campaign
          </button>
        </div>

        {/* New Campaign Form */}
        {showNewCampaign && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg mb-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">New Campaign</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Campaign Name
                </label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., Product Launch Outreach"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Message Template
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Hey! I noticed you're interested in..."
                />
                <p className="text-xs text-gray-500 mt-1">Use {'{username}'} to personalize messages</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Target Usernames (one per line)
                </label>
                <textarea
                  value={targetUsers}
                  onChange={(e) => setTargetUsers(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white font-mono text-sm"
                  placeholder="@user1&#10;@user2&#10;@user3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Delay Between Messages (seconds)
                </label>
                <input
                  type="number"
                  value={delay}
                  onChange={(e) => setDelay(parseInt(e.target.value))}
                  min="1"
                  max="60"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={createCampaign}
                  className="instagram-gradient text-white px-6 py-2 rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Create Campaign
                </button>
                <button
                  onClick={() => setShowNewCampaign(false)}
                  className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Campaigns List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Campaigns</h2>

          {campaigns.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 p-12 rounded-xl shadow-lg text-center">
              <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                No campaigns yet
              </h3>
              <p className="text-gray-500 dark:text-gray-500">
                Create your first campaign to get started with automated messaging
              </p>
            </div>
          ) : (
            campaigns.map((campaign) => (
              <div key={campaign.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {campaign.name}
                      </h3>
                      <span className={`${getStatusColor(campaign.status)} text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1`}>
                        {getStatusIcon(campaign.status)}
                        {campaign.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                      {campaign.message.substring(0, 100)}...
                    </p>
                    <p className="text-gray-500 dark:text-gray-500 text-xs">
                      Created {campaign.createdAt.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>{campaign.sent} / {campaign.total}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="instagram-gradient h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(campaign.sent / campaign.total) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {campaign.status === 'draft' && (
                    <button
                      onClick={() => startCampaign(campaign.id)}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Start Campaign
                    </button>
                  )}

                  {campaign.status === 'running' && (
                    <button
                      onClick={() => pauseCampaign(campaign.id)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4" />
                      Pause
                    </button>
                  )}

                  {campaign.status === 'paused' && (
                    <button
                      onClick={() => startCampaign(campaign.id)}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-all flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Resume
                    </button>
                  )}

                  <button
                    onClick={() => deleteCampaign(campaign.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BackToHomeButton } from '@/components/back-to-home-button';

export default function ApiDocumentationPage() {
  const apiCategories = [
    {
      title: 'Market Endpoints',
      description: 'Real-time carbon credit pricing and market data',
      endpoints: [
        { method: 'GET', url: '/api/market/price', description: 'Real-time carbon credit pricing' },
        { method: 'GET', url: '/api/market/price-history', description: 'Historical price data (configurable days)' },
        { method: 'GET', url: '/api/market/metrics', description: 'Market statistics & analytics' },
        { method: 'POST', url: '/api/market/order', description: 'Place buy/sell orders' },
      ],
    },
    {
      title: 'Comparison Endpoints',
      description: 'Project benchmarking and comparison',
      endpoints: [
        { method: 'GET', url: '/api/comparison', description: 'Compare multiple projects' },
        { method: 'GET', url: '/api/comparison/rankings', description: 'Project rankings by metric' },
      ],
    },
    {
      title: 'Historical Data Endpoints',
      description: 'Time-series analysis and predictions',
      endpoints: [
        { method: 'GET', url: '/api/history/timeseries', description: 'Time-series data fetch' },
        { method: 'GET', url: '/api/history/prediction', description: 'Trend prediction (90 days)' },
        { method: 'GET', url: '/api/history/seasonal', description: 'Seasonal pattern analysis' },
        { method: 'GET', url: '/api/history/statistics', description: 'Statistical summary' },
      ],
    },
    {
      title: 'Admin Endpoints',
      description: 'System administration and metrics',
      endpoints: [
        { method: 'GET', url: '/api/admin/metrics', description: 'System health metrics' },
        { method: 'GET', url: '/api/admin/users', description: 'List all users' },
        { method: 'POST', url: '/api/admin/users', description: 'Create new user' },
        { method: 'GET', url: '/api/admin/projects', description: 'List all projects' },
        { method: 'GET', url: '/api/admin/audit', description: 'Audit log retrieval' },
      ],
    },
    {
      title: 'Export Endpoint',
      description: 'Data export functionality',
      endpoints: [
        { method: 'POST', url: '/api/export', description: 'Export data (CSV/JSON/PDF/Excel)' },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-900 to-slate-900 text-slate-100"><div className="container mx-auto py-6 sm:py-10 px-4 sm:px-6 space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mb-2">API Documentation</h1>
          <p className="text-sm sm:text-base text-emerald-200/80">
            Welcome to the Blue Carbon Registry MRV System API reference. Here you can find a list of all available REST API endpoints to integrate with our backend services.
          </p>
        </div>
        <BackToHomeButton />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
        {apiCategories.map((category, index) => (
          <Card key={index} className="overflow-hidden">
            <CardHeader className="bg-muted/50 border-b">
              <CardTitle className="text-2xl">{category.title}</CardTitle>
              <CardDescription className="text-base">{category.description}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {category.endpoints.map((endpoint, i) => (
                  <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 md:p-6 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center space-x-4 mb-2 md:mb-0">
                      <Badge variant={endpoint.method === 'GET' ? 'default' : 'secondary'} className="w-16 justify-center font-mono">
                        {endpoint.method}
                      </Badge>
                      <code className="text-sm md:text-base font-semibold text-primary px-2 py-1 bg-muted rounded">
                        {endpoint.url}
                      </code>
                    </div>
                    <div className="text-sm text-muted-foreground md:text-right">
                      {endpoint.description}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
    </div>
  );
}

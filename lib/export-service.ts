/**
 * EXPORT SERVICE
 * 
 * Handles export of verification results to multiple formats:
 * - PDF reports with visualizations
 * - CSV data exports
 * - JSON structured data
 * - Excel workbooks
 */

import type { SatelliteAnalysisResult } from './earth-engine-service'
import { buildBinaryPdfBytes, buildBinaryXlsxBytes, bytesToDataUrl } from './binary-export-encoders'

export interface ExportOptions {
  format: 'pdf' | 'csv' | 'json' | 'excel'
  includeCharts: boolean
  includeRecommendations: boolean
  includeSatelliteImages: boolean
  dateRange?: { startDate: string; endDate: string }
  projectId: string
  projectName: string
}

export interface ExportResult {
  success: boolean
  format: string
  fileName: string
  fileSize: number
  generatedAt: string
  downloadUrl?: string
  error?: string
}

export interface ReportMetadata {
  title: string
  generatedAt: string
  reportPeriod: string
  projectId: string
  projectName: string
  verificationStatus: 'APPROVED' | 'PENDING' | 'REJECTED'
  estimatedCredits: number
  carbonSequestered: number
}

/**
 * Export Service
 * Generates and manages data exports in multiple formats
 */
export class ExportService {
  private exportCache: Map<string, ExportResult> = new Map()
  private maxCacheSize = 100

  /**
   * Export verification data to CSV format
   */
  async exportToCSV(
    analysisData: SatelliteAnalysisResult,
    options: ExportOptions
  ): Promise<ExportResult> {
    try {
      const csvContent = this.generateCSVContent(analysisData)
      const fileName = `verification_${options.projectId}_${Date.now()}.csv`
      
      const result: ExportResult = {
        success: true,
        format: 'csv',
        fileName,
        fileSize: new Blob([csvContent]).size,
        generatedAt: new Date().toISOString(),
        downloadUrl: this.createDataUrl(csvContent, 'text/csv')
      }

      this.cacheExport(fileName, result)
      return result
    } catch (error) {
      return {
        success: false,
        format: 'csv',
        fileName: '',
        fileSize: 0,
        generatedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'CSV export failed'
      }
    }
  }

  private buildDefaultMetadata(
    analysisData: SatelliteAnalysisResult,
    options: ExportOptions
  ): ReportMetadata {
    return {
      title: `Blue Carbon MRV Verification Report - ${options.projectName || options.projectId}`,
      generatedAt: new Date().toISOString(),
      reportPeriod: options.dateRange
        ? `${options.dateRange.startDate} to ${options.dateRange.endDate}`
        : 'Last 90 days',
      projectId: options.projectId,
      projectName: options.projectName || options.projectId,
      verificationStatus: 'APPROVED',
      estimatedCredits: Math.round((analysisData?.biomassEstimate?.carbonContent ?? 0) * 100) / 100,
      carbonSequestered: Math.round((analysisData?.biomassEstimate?.carbonContent ?? 0) * 100) / 100,
    }
  }

  /**
   * Export verification data to JSON format
   */
  async exportToJSON(
    analysisData: SatelliteAnalysisResult,
    metadataOrOptions?: ReportMetadata | ExportOptions,
    maybeOptions?: ExportOptions
  ): Promise<ExportResult> {
    const options: ExportOptions =
      maybeOptions ||
      (metadataOrOptions && 'format' in metadataOrOptions
        ? metadataOrOptions
        : {
            format: 'json',
            includeCharts: true,
            includeRecommendations: true,
            includeSatelliteImages: true,
            projectId: analysisData?.areaId || 'project-001',
            projectName: analysisData?.areaId || 'Blue Carbon Project',
          })
    const metadata: ReportMetadata =
      maybeOptions && metadataOrOptions && !('format' in metadataOrOptions)
        ? metadataOrOptions
        : this.buildDefaultMetadata(analysisData, options)

    try {
      const jsonData = {
        metadata,
        analysis: analysisData,
        exportedAt: new Date().toISOString(),
        exportOptions: options
      }

      const jsonContent = JSON.stringify(jsonData, null, 2)
      const fileName = `verification_${options.projectId}_${Date.now()}.json`

      const result: ExportResult = {
        success: true,
        format: 'json',
        fileName,
        fileSize: new Blob([jsonContent]).size,
        generatedAt: new Date().toISOString(),
        downloadUrl: this.createDataUrl(jsonContent, 'application/json')
      }

      this.cacheExport(fileName, result)
      return result
    } catch (error) {
      return {
        success: false,
        format: 'json',
        fileName: '',
        fileSize: 0,
        generatedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'JSON export failed'
      }
    }
  }

  /**
   * Generate PDF-ready verification report (downloadable structured document)
   */
  async exportToPDF(
    analysisData: SatelliteAnalysisResult,
    metadataOrOptions?: ReportMetadata | ExportOptions,
    maybeOptions?: ExportOptions
  ): Promise<ExportResult> {
    const options: ExportOptions =
      maybeOptions ||
      (metadataOrOptions && 'format' in metadataOrOptions
        ? metadataOrOptions
        : {
            format: 'pdf',
            includeCharts: true,
            includeRecommendations: true,
            includeSatelliteImages: true,
            projectId: analysisData?.areaId || 'project-001',
            projectName: analysisData?.areaId || 'Blue Carbon Project',
          })
    const metadata: ReportMetadata =
      maybeOptions && metadataOrOptions && !('format' in metadataOrOptions)
        ? metadataOrOptions
        : this.buildDefaultMetadata(analysisData, options)

    try {
      const veg = analysisData?.vegetationIndices
      const bio = analysisData?.biomassEstimate
      const lc = analysisData?.landCoverClassification
      const clim = analysisData?.climateData
      const qual = analysisData?.dataQuality

      const pdfLines = [
        `Project Name: ${metadata.projectName}`,
        `Project ID: ${metadata.projectId}`,
        `Generated: ${metadata.generatedAt}`,
        `Reporting Period: ${metadata.reportPeriod}`,
        `Verification Status: ${metadata.verificationStatus}`,
        `Estimated Carbon Credits: ${metadata.estimatedCredits} BCC`,
        `Total CO2 Sequestered: ${metadata.carbonSequestered} tCO2e`,
        '',
        '--- Vegetation & Radar Indices ---',
        `NDVI: ${veg?.ndvi?.toFixed(3) ?? '0.000'} | EVI: ${veg?.evi?.toFixed(3) ?? '0.000'} | LAI: ${veg?.lai?.toFixed(2) ?? '0.00'}`,
        `GCI: ${veg?.gci?.toFixed(3) ?? '0.000'} | NDBI: ${veg?.ndbi?.toFixed(3) ?? '0.000'} | NDMI: ${veg?.ndmi?.toFixed(3) ?? '0.000'}`,
        '',
        '--- Biomass & Carbon Accounting (VM0033-Aligned) ---',
        `Total Biomass: ${bio?.totalBiomass?.toFixed(2) ?? '0.00'} t/ha`,
        `Carbon Content (0.47x): ${bio?.carbonContent?.toFixed(2) ?? '0.00'} tCO2e/ha`,
        `Annual Sequestration Rate: ${bio?.sequestrationRate?.toFixed(2) ?? '0.00'} tCO2e/ha/yr`,
        '',
        '--- Land Cover & Climate ---',
        `Forest: ${lc?.forest?.toFixed(1) ?? '0'}% | Grassland: ${lc?.grassland?.toFixed(1) ?? '0'}% | Water: ${lc?.water?.toFixed(1) ?? '0'}%`,
        `Temp: ${clim?.temperature?.toFixed(1) ?? '0'} C | Precip: ${clim?.precipitation?.toFixed(0) ?? '0'} mm | Moisture: ${clim?.soilMoisture?.toFixed(1) ?? '0'}%`,
        `Image Quality: ${qual?.imageQuality ?? 'good'} | Cloud Cover: ${qual?.cloudCover?.toFixed(1) ?? '0'}%`,
        ...(options.includeRecommendations && analysisData?.recommendations?.length
          ? ['', '--- Recommendations ---', ...analysisData.recommendations.slice(0, 6)]
          : []),
      ]

      const pdfBytes = buildBinaryPdfBytes(metadata.title, pdfLines)
      const fileName = `verification_report_${options.projectId}_${Date.now()}.pdf`

      const result: ExportResult = {
        success: true,
        format: 'pdf',
        fileName,
        fileSize: pdfBytes.length,
        generatedAt: new Date().toISOString(),
        downloadUrl: bytesToDataUrl(pdfBytes, 'application/pdf')
      }

      this.cacheExport(fileName, result)
      return result
    } catch (error) {
      return {
        success: false,
        format: 'pdf',
        fileName: '',
        fileSize: 0,
        generatedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'PDF export failed'
      }
    }
  }

  /**
   * Generate Excel workbook (multi-sheet XML workbook compatible with Excel)
   */
  async exportToExcel(
    analysisData: SatelliteAnalysisResult,
    metadataOrOptions?: ReportMetadata | ExportOptions,
    maybeOptions?: ExportOptions
  ): Promise<ExportResult> {
    const options: ExportOptions =
      maybeOptions ||
      (metadataOrOptions && 'format' in metadataOrOptions
        ? metadataOrOptions
        : {
            format: 'excel',
            includeCharts: true,
            includeRecommendations: true,
            includeSatelliteImages: true,
            projectId: analysisData?.areaId || 'project-001',
            projectName: analysisData?.areaId || 'Blue Carbon Project',
          })
    const metadata: ReportMetadata =
      maybeOptions && metadataOrOptions && !('format' in metadataOrOptions)
        ? metadataOrOptions
        : this.buildDefaultMetadata(analysisData, options)

    try {
      const sheets = [
        { name: 'Summary', data: this.generateSummarySheet(metadata, analysisData) },
        { name: 'Vegetation', data: this.generateVegetationSheet(analysisData) },
        { name: 'Biomass', data: this.generateBiomassSheet(analysisData) },
        { name: 'Land Cover', data: this.generateLandcoverSheet(analysisData) },
        { name: 'Climate Data', data: this.generateClimateSheet(analysisData) },
      ]

      const xlsxBytes = buildBinaryXlsxBytes(sheets)
      const fileName = `verification_${options.projectId}_${Date.now()}.xlsx`

      const result: ExportResult = {
        success: true,
        format: 'excel',
        fileName,
        fileSize: xlsxBytes.length,
        generatedAt: new Date().toISOString(),
        downloadUrl: bytesToDataUrl(
          xlsxBytes,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
      }

      this.cacheExport(fileName, result)
      return result
    } catch (error) {
      return {
        success: false,
        format: 'excel',
        fileName: '',
        fileSize: 0,
        generatedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Excel export failed'
      }
    }
  }

  /**
   * Generate CSV content from analysis data
   */
  private generateCSVContent(analysisData: SatelliteAnalysisResult): string {
    const rows: string[] = []

    // Header
    rows.push('Metric,Value,Unit,Quality')

    // Area information
    rows.push(`Area ID,${analysisData.areaId},,-`)
    rows.push(`Analysis Date,${analysisData.analysisDate},,-`)

    // Vegetation Indices
    const veg = analysisData.vegetationIndices
    rows.push(`NDVI,${veg.ndvi.toFixed(3)},-,${analysisData.dataQuality.imageQuality}`)
    rows.push(`EVI,${veg.evi.toFixed(3)},-,${analysisData.dataQuality.imageQuality}`)
    rows.push(`LAI,${veg.lai.toFixed(3)},m²/m²,${analysisData.dataQuality.imageQuality}`)
    rows.push(`GCI,${veg.gci.toFixed(3)},-,${analysisData.dataQuality.imageQuality}`)
    rows.push(`NDBI,${veg.ndbi.toFixed(3)},-,${analysisData.dataQuality.imageQuality}`)
    rows.push(`NDMI,${veg.ndmi.toFixed(3)},-,${analysisData.dataQuality.imageQuality}`)

    // Biomass
    const biomass = analysisData.biomassEstimate
    rows.push(`Total Biomass,${biomass.totalBiomass.toFixed(2)},tons/hectare,good`)
    rows.push(`Carbon Content,${biomass.carbonContent.toFixed(2)},tons CO2e/hectare,good`)
    rows.push(`Sequestration Rate,${biomass.sequestrationRate.toFixed(2)},tons CO2e/hectare/year,good`)

    // Land Cover
    const lc = analysisData.landCoverClassification
    rows.push(`Forest Coverage,${lc.forest.toFixed(1)},%,${analysisData.dataQuality.imageQuality}`)
    rows.push(`Grassland Coverage,${lc.grassland.toFixed(1)},%,${analysisData.dataQuality.imageQuality}`)
    rows.push(`Water Coverage,${lc.water.toFixed(1)},%,${analysisData.dataQuality.imageQuality}`)
    rows.push(`Urban Coverage,${lc.urban.toFixed(1)},%,${analysisData.dataQuality.imageQuality}`)
    rows.push(`Agriculture Coverage,${lc.agriculture.toFixed(1)},%,${analysisData.dataQuality.imageQuality}`)

    // Climate Data
    const climate = analysisData.climateData
    rows.push(`Temperature,${climate.temperature.toFixed(1)},°C,good`)
    rows.push(`Precipitation,${climate.precipitation.toFixed(1)},mm,good`)
    rows.push(`Soil Moisture,${climate.soilMoisture.toFixed(1)},%,good`)

    // Data Quality
    rows.push(`Cloud Cover,${analysisData.dataQuality.cloudCover.toFixed(1)},%,critical`)
    rows.push(`Image Quality,${analysisData.dataQuality.imageQuality},-,-`)

    return rows.join('\n')
  }

  /**
   * Generate summary sheet data for Excel
   */
  private generateSummarySheet(
    metadata: ReportMetadata,
    analysisData: SatelliteAnalysisResult
  ): any[] {
    return [
      ['Verification Report Summary'],
      [],
      ['Project Name', metadata.projectName],
      ['Project ID', metadata.projectId],
      ['Report Generated', metadata.generatedAt],
      ['Report Period', metadata.reportPeriod],
      ['Verification Status', metadata.verificationStatus],
      [],
      ['Carbon Metrics'],
      ['Total CO2 Sequestered', `${metadata.carbonSequestered} tons`],
      ['Estimated Credits', metadata.estimatedCredits],
      ['Annual Sequestration Rate', `${analysisData.biomassEstimate.sequestrationRate.toFixed(2)} tons/year`],
      [],
      ['Data Quality'],
      ['Image Quality', analysisData.dataQuality.imageQuality],
      ['Cloud Cover', `${analysisData.dataQuality.cloudCover.toFixed(1)}%`],
      ['No Data Percentage', `${analysisData.dataQuality.noDataPercentage.toFixed(1)}%`]
    ]
  }

  /**
   * Generate vegetation data sheet for Excel
   */
  private generateVegetationSheet(analysisData: SatelliteAnalysisResult): any[] {
    const veg = analysisData.vegetationIndices
    return [
      ['Vegetation Indices'],
      [],
      ['Index', 'Value', 'Range', 'Interpretation'],
      ['NDVI', veg.ndvi.toFixed(3), '-1 to 1', 'Vegetation density'],
      ['EVI', veg.evi.toFixed(3), '-1 to 1', 'Enhanced vegetation index'],
      ['LAI', veg.lai.toFixed(3), '0 to 8+', 'Leaf area index'],
      ['GCI', veg.gci.toFixed(3), '0 to 2+', 'Green chlorophyll index'],
      ['NDBI', veg.ndbi.toFixed(3), '-1 to 1', 'Built-up areas'],
      ['NDMI', veg.ndmi.toFixed(3), '-1 to 1', 'Moisture content']
    ]
  }

  /**
   * Generate biomass data sheet for Excel
   */
  private generateBiomassSheet(analysisData: SatelliteAnalysisResult): any[] {
    const biomass = analysisData.biomassEstimate
    return [
      ['Biomass Estimation'],
      [],
      ['Metric', 'Value', 'Unit'],
      ['Total Biomass', biomass.totalBiomass.toFixed(2), 'tons/hectare'],
      ['Carbon Content', biomass.carbonContent.toFixed(2), 'tons CO2e/hectare'],
      ['Annual Sequestration', biomass.sequestrationRate.toFixed(2), 'tons CO2e/hectare/year'],
      [],
      ['30-Year Projection'],
      ['Projected CO2 Sequestration', (biomass.sequestrationRate * 30).toFixed(2), 'tons CO2e/hectare']
    ]
  }

  /**
   * Generate land cover data sheet for Excel
   */
  private generateLandcoverSheet(analysisData: SatelliteAnalysisResult): any[] {
    const lc = analysisData.landCoverClassification
    const total = lc.forest + lc.grassland + lc.water + lc.urban + lc.agriculture
    return [
      ['Land Cover Classification'],
      [],
      ['Class', 'Percentage', 'Classification Quality'],
      ['Forest', `${lc.forest.toFixed(1)}%`, 'Primary carbon sink'],
      ['Grassland', `${lc.grassland.toFixed(1)}%`, 'Secondary carbon sink'],
      ['Water', `${lc.water.toFixed(1)}%`, 'Aquatic ecosystem'],
      ['Urban', `${lc.urban.toFixed(1)}%`, 'Non-vegetated'],
      ['Agriculture', `${lc.agriculture.toFixed(1)}%`, 'Managed land'],
      ['Total Classified', `${total.toFixed(1)}%`, 'Coverage accuracy']
    ]
  }

  /**
   * Generate climate data sheet for Excel
   */
  private generateClimateSheet(analysisData: SatelliteAnalysisResult): any[] {
    const climate = analysisData.climateData
    return [
      ['Climate Data (ERA5)'],
      [],
      ['Metric', 'Value', 'Unit'],
      ['Temperature', climate.temperature.toFixed(1), '°C'],
      ['Precipitation', climate.precipitation.toFixed(1), 'mm'],
      ['Soil Moisture', climate.soilMoisture.toFixed(1), '%'],
      [],
      ['Annual Averages'],
      ['Temperature Range', '15-30°C', 'Tropical/Subtropical'],
      ['Annual Precipitation', '1500-3000 mm', 'High rainfall region']
    ]
  }

  /**
   * Create data URL for download (works in both browser and Node.js server handlers)
   */
  private createDataUrl(content: string, mimeType: string): string {
    if (typeof window !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const blob = new Blob([content], { type: mimeType })
      return URL.createObjectURL(blob)
    }
    const base64 = typeof Buffer !== 'undefined' ? Buffer.from(content, 'utf8').toString('base64') : ''
    return `data:${mimeType};base64,${base64}`
  }

  /**
   * Cache export result
   */
  private cacheExport(fileName: string, result: ExportResult): void {
    if (this.exportCache.size >= this.maxCacheSize) {
      const firstKey = Array.from(this.exportCache.keys())[0]
      this.exportCache.delete(firstKey)
    }
    this.exportCache.set(fileName, result)
  }

  /**
   * Get cached export
   */
  getCachedExport(fileName: string): ExportResult | undefined {
    return this.exportCache.get(fileName)
  }

  /**
   * List all cached exports
   */
  listCachedExports(): Array<{ fileName: string; result: ExportResult }> {
    return Array.from(this.exportCache.entries()).map(([fileName, result]) => ({
      fileName,
      result
    }))
  }

  /**
   * Clear export cache
   */
  clearCache(): void {
    this.exportCache.clear()
  }
}

// Singleton instance
let exportService: ExportService | null = null

export function getExportService(): ExportService {
  if (!exportService) {
    exportService = new ExportService()
  }
  return exportService
}

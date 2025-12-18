export interface TimeEntry {
    dateWorked: string
    hoursWorked: number
    hourlyRate: number
    amount: number
}

export interface ConsultantHoursResponse {
    taskId: string
    taskName: string
    consultantId: string
    consultantName: string
    totalHoursWorked: number
    totalAmountDue: number
    timeEntryCount: number
    timeEntries: TimeEntry[]
}

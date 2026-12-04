export type OperationRecord = {
    device: string;
    operation: string;
    inputs: Record<string, string>;
    success: boolean;
    message: string;
    output: string;
    timestamp: string;
};

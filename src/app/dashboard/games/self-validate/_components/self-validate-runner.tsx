'use client';

import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

type RecentSessionInfo = {
  sessionId: string;
  gameUuid: string;
  currency: string;
  createdAt: string;
  gameName?: string | null;
  provider?: string | null;
};

type ValidationResult = {
  success: boolean;
  log: string[];
};

type SelfValidateRunnerProps = {
  recentSession: RecentSessionInfo | null;
};

export function SelfValidateRunner({ recentSession }: SelfValidateRunnerProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  const isErrorEntry = (entry: string) => /fail|error|❌/i.test(entry ?? '');

  const {
    totalTests,
    failedTests,
    passedTests,
    errorEntries,
    firstErrorEntry
  } = useMemo(() => {
    const logEntries = result?.log ?? [];
    const failures = logEntries.filter((entry) => isErrorEntry(entry));
    return {
      totalTests: logEntries.length,
      failedTests: failures.length,
      passedTests: Math.max(logEntries.length - failures.length, 0),
      errorEntries: failures,
      firstErrorEntry: failures[0] ?? null
    };
  }, [result]);

  const sessionSummary = useMemo(() => {
    if (!recentSession) return null;
    const started = new Date(recentSession.createdAt).toLocaleString();
    return `${recentSession.sessionId} · ${recentSession.currency} · started ${started}`;
  }, [recentSession]);

  const downloadLog = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'self-validation-log.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyEntry = async (entry: string) => {
    try {
      await navigator.clipboard.writeText(entry);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRun = async () => {
    setIsRunning(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/v1/slotegrator/self-validate', {
        method: 'POST'
      });

      const data = await response.json();
      const log = Array.isArray(data.log) ? data.log : [];
      const success = Boolean(data.success);

      if (!response.ok) {
        setError('Self-validation failed. Review the log for details.');
      }

      setResult({ success, log });
    } catch (err) {
      setError('Request failed. Check network or server logs.');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Card className='h-full w-full'>
      <CardHeader>
        <CardTitle>Run self-validation</CardTitle>
        <CardDescription>
          Calls Slotegrator /self-validate. Keep your game session open while it
          runs.
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='flex flex-col gap-2 text-sm'>
          <div className='flex flex-wrap items-center gap-2'>
            <Button onClick={handleRun} disabled={isRunning} size='sm'>
              {isRunning ? 'Running...' : 'Run self-validation'}
            </Button>
            <Button
              onClick={downloadLog}
              disabled={!result}
              size='sm'
              variant='outline'
            >
              Download log
            </Button>
            <Button
              onClick={() => setShowRaw((v) => !v)}
              disabled={!result}
              size='sm'
              variant='ghost'
            >
              {showRaw ? 'Hide raw' : 'View raw'}
            </Button>
            {result ? (
              <Badge variant={result.success ? 'default' : 'destructive'}>
                {result.success ? 'Passed' : 'Failed'}
              </Badge>
            ) : null}
          </div>
          {sessionSummary ? (
            <p className='text-muted-foreground text-xs'>
              Using recent session: {sessionSummary}
            </p>
          ) : (
            <p className='text-muted-foreground text-xs'>
              No active session detected yet; run after opening a game.
            </p>
          )}
          <p className='text-muted-foreground text-xs'>
            Validation may take a few seconds. Logs appear below once complete.
          </p>
        </div>

        {result ? (
          <div className='flex flex-wrap gap-2 text-xs font-medium'>
            <Badge variant='outline'>Total: {totalTests}</Badge>
            <Badge variant='default'>Passed: {passedTests}</Badge>
            <Badge variant={failedTests ? 'destructive' : 'outline'}>
              Failed: {failedTests}
            </Badge>
          </div>
        ) : null}

        {error ? <p className='text-destructive text-sm'>{error}</p> : null}

        {failedTests > 0 ? (
          <div className='border-destructive/40 bg-destructive/5 rounded-md border p-3'>
            <div className='text-destructive mb-2 flex items-center justify-between text-xs font-semibold tracking-wide uppercase'>
              <span>Error details</span>
              <Badge variant='destructive'>{failedTests} issue(s)</Badge>
            </div>
            {firstErrorEntry ? (
              <div className='text-destructive space-y-2 text-sm'>
                <p className='font-semibold'>First failure</p>
                <pre className='font-mono text-xs wrap-break-word whitespace-pre-wrap'>
                  {firstErrorEntry}
                </pre>
              </div>
            ) : null}
            <div className='mt-3 space-y-2'>
              {errorEntries.map((entry, idx) => (
                <div
                  key={`${idx}-${entry.slice(0, 20)}`}
                  className='border-destructive/30 text-destructive rounded-md border bg-white/40 p-2 text-xs shadow-sm'
                >
                  <div className='mb-1 flex items-center justify-between'>
                    <span className='font-semibold'>Error #{idx + 1}</span>
                    <Button
                      size='sm'
                      variant='ghost'
                      onClick={() => copyEntry(entry)}
                    >
                      Copy
                    </Button>
                  </div>
                  <pre className='font-mono text-xs wrap-break-word whitespace-pre-wrap'>
                    {entry}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className='rounded-md border'>
          <div className='text-muted-foreground border-b px-4 py-2 text-xs font-semibold tracking-wide uppercase'>
            Validation log
          </div>
          <ScrollArea className='h-[calc(100dvh-400px)] px-4 py-3'>
            {result ? (
              showRaw ? (
                <pre className='text-xs wrap-break-word whitespace-pre-wrap'>
                  {JSON.stringify(result, null, 2)}
                </pre>
              ) : result.log?.length ? (
                <div className='space-y-2'>
                  {result.log.map((entry: string, idx: number) => {
                    const errorish = isErrorEntry(entry);
                    return (
                      <div
                        key={`${idx}-${entry.slice(0, 20)}`}
                        className={`rounded-md border p-3 text-sm ${
                          errorish
                            ? 'border-destructive/50 bg-destructive/5 text-destructive'
                            : 'bg-muted/40'
                        }`}
                      >
                        <div className='text-muted-foreground mb-2 flex items-center justify-between gap-2 text-xs'>
                          <span>#{idx + 1}</span>
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={() => copyEntry(entry)}
                          >
                            Copy
                          </Button>
                        </div>
                        <pre className='font-mono text-xs wrap-break-word whitespace-pre-wrap'>
                          {entry}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className='text-muted-foreground text-sm'>
                  No log entries returned.
                </p>
              )
            ) : (
              <p className='text-muted-foreground text-sm'>
                No log yet. Run self-validation to see results.
              </p>
            )}
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}

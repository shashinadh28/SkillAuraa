"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  CheckCircle,
  XCircle,
  Search,
  Download,
  Share2,
  Award,
  Calendar,
  User,
  BookOpen,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export interface CertificateData {
  id: string;
  studentName: string;
  courseName: string;
  issueDate: Date;
  completionDate: Date;
  instructorName: string;
  grade: string;
  blockchainHash: string;
  verified: boolean;
  certificateUrl: string;
}

interface CertificateVerificationProps {
  onVerify?: (certificateId: string) => void;
}

export function CertificateVerification({ onVerify }: CertificateVerificationProps) {
  const [certificateId, setCertificateId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleVerify = async () => {
    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    setIsVerifying(true);
    setError('');
    setCertificate(null);

    try {
      // TODO: Replace with actual blockchain verification API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock certificate data
      const mockCertificate: CertificateData = {
        id: certificateId,
        studentName: 'John Doe',
        courseName: 'Advanced React Development',
        issueDate: new Date('2024-01-15'),
        completionDate: new Date('2024-01-10'),
        instructorName: 'Sarah Johnson',
        grade: 'A+',
        blockchainHash: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        verified: true,
        certificateUrl: '/certificates/sample.pdf'
      };

      setCertificate(mockCertificate);
      onVerify?.(certificateId);
      toast.success('Certificate verified successfully!');
    } catch (err) {
      setError('Certificate not found or invalid');
      toast.error('Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCopyHash = () => {
    if (certificate?.blockchainHash) {
      navigator.clipboard.writeText(certificate.blockchainHash);
      setCopied(true);
      toast.success('Blockchain hash copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = () => {
    if (certificate) {
      const shareUrl = `${window.location.origin}/verify-certificate/${certificate.id}`;
      navigator.clipboard.writeText(shareUrl);
      toast.success('Verification link copied!');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-4">
        <motion.div
          className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-2xl"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Shield className="w-10 h-10 text-white" />
        </motion.div>
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Certificate Verification
          </h1>
          <p className="text-lg text-muted-foreground">
            Verify the authenticity of SkillAura certificates using blockchain technology
          </p>
        </div>
      </div>

      {/* Verification Form */}
      <Card className="border-border/50 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            Enter Certificate ID
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Input
              placeholder="e.g., MG-2024-CERT-12345"
              value={certificateId}
              onChange={(e) => {
                setCertificateId(e.target.value);
                setError('');
              }}
              className="flex-1 h-12 text-lg border-border focus:border-primary"
              onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
            />
            <Button
              onClick={handleVerify}
              disabled={isVerifying || !certificateId.trim()}
              className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-semibold"
            >
              {isVerifying ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Verifying...
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5 mr-2" />
                  Verify
                </>
              )}
            </Button>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3"
            >
              <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Certificate Details */}
      {certificate && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className={`border-2 shadow-xl overflow-hidden ${
            certificate.verified 
              ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50'
              : 'border-red-500 bg-gradient-to-br from-red-50 to-orange-50'
          }`}>
            {/* Verification Status Banner */}
            <div className={`p-4 flex items-center justify-between ${
              certificate.verified 
                ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                : 'bg-gradient-to-r from-red-500 to-orange-600'
            }`}>
              <div className="flex items-center gap-3">
                {certificate.verified ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-white" />
                    <div>
                      <h3 className="font-bold text-white">Certificate Verified</h3>
                      <p className="text-xs text-white/90">
                        This certificate is authentic and issued by SkillAura
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 text-white" />
                    <div>
                      <h3 className="font-bold text-white">Verification Failed</h3>
                      <p className="text-xs text-white/90">
                        This certificate could not be verified
                      </p>
                    </div>
                  </>
                )}
              </div>
              <Badge className="bg-white/20 text-white border-white/30">
                Blockchain Verified
              </Badge>
            </div>

            <CardContent className="p-8 space-y-6">
              {/* Certificate Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="w-4 h-4" />
                    <span>Student Name</span>
                  </div>
                  <p className="text-lg font-semibold text-foreground">
                    {certificate.studentName}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BookOpen className="w-4 h-4" />
                    <span>Course Name</span>
                  </div>
                  <p className="text-lg font-semibold text-foreground">
                    {certificate.courseName}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>Issue Date</span>
                  </div>
                  <p className="text-lg font-semibold text-foreground">
                    {certificate.issueDate.toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Award className="w-4 h-4" />
                    <span>Grade</span>
                  </div>
                  <p className="text-lg font-semibold text-foreground">
                    {certificate.grade}
                  </p>
                </div>
              </div>

              {/* Blockchain Hash */}
              <div className="p-4 bg-muted/50 border border-border/30 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="w-4 h-4" />
                    <span>Blockchain Transaction Hash</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyHash}
                    className="h-8"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-2 text-green-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-sm font-mono text-foreground break-all">
                  {certificate.blockchainHash}
                </p>
                <a
                  href={`https://etherscan.io/tx/${certificate.blockchainHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  View on Blockchain Explorer
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-border/30">
                <Button
                  className="flex-1 bg-primary hover:bg-primary/90"
                  onClick={() => window.open(certificate.certificateUrl, '_blank')}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Certificate
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleShare}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Verification
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Info Section */}
      <Card className="border-border/50 bg-blue-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-foreground">
                About Blockchain Verification
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All SkillAura certificates are recorded on the Ethereum blockchain, providing
                permanent, tamper-proof verification. Each certificate has a unique transaction
                hash that can be independently verified on the public blockchain.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}




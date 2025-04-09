"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Settings, 
  Save, 
  Globe, 
  Bell, 
  Shield, 
  Palette, 
  Mail, 
  Plus, 
  ChevronRight,
  Type,
  Image,
  Sliders,
  Lock,
  FileCode,
  AlertTriangle,
  FileCog,
  Database,
  Clock
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  Timestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

// Default settings object structure
interface PlatformSettings {
  general: {
    platformName: string;
    tagline: string;
    contactEmail: string;
    supportEmail: string;
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
  branding: {
    primaryColor: string;
    secondaryColor: string;
    logoUrl: string;
    faviconUrl: string;
    loginBackgroundUrl: string;
  };
  notifications: {
    emailNotifications: boolean;
    tutorApplications: boolean;
    newStudentRegistration: boolean;
    coursePublished: boolean;
    newPurchase: boolean;
    systemAlerts: boolean;
  };
  security: {
    passwordMinLength: number;
    requireSpecialChars: boolean;
    requireNumbers: boolean;
    twoFactorAuth: boolean;
    sessionTimeout: number; // in minutes
    maxLoginAttempts: number;
  };
  integrations: {
    googleAnalyticsId: string;
    stripePublishableKey: string;
    stripeSecretKey: string;
    googleApiKey: string;
    recaptchaSiteKey: string;
    recaptchaSecretKey: string;
  };
}

// Initial settings with default values
const defaultSettings: PlatformSettings = {
  general: {
    platformName: 'Moonglade Learning Platform',
    tagline: 'Learn from the best tutors',
    contactEmail: 'contact@moonglade.com',
    supportEmail: 'support@moonglade.com',
    maintenanceMode: false,
    maintenanceMessage: 'We are currently performing maintenance. Please check back later.',
  },
  branding: {
    primaryColor: '#4f46e5',
    secondaryColor: '#10b981',
    logoUrl: '/images/moonglade-logo-main.png',
    faviconUrl: '/favicon.ico',
    loginBackgroundUrl: '/images/login-bg.jpg',
  },
  notifications: {
    emailNotifications: true,
    tutorApplications: true,
    newStudentRegistration: true,
    coursePublished: true,
    newPurchase: true,
    systemAlerts: true,
  },
  security: {
    passwordMinLength: 8,
    requireSpecialChars: true,
    requireNumbers: true,
    twoFactorAuth: false,
    sessionTimeout: 60,
    maxLoginAttempts: 5,
  },
  integrations: {
    googleAnalyticsId: '',
    stripePublishableKey: '',
    stripeSecretKey: '',
    googleApiKey: '',
    recaptchaSiteKey: '',
    recaptchaSecretKey: '',
  },
};

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<PlatformSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    const fetchSettings = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        // Try to fetch existing settings from Firestore
        const settingsDoc = await getDoc(doc(db, 'settings', 'platform'));
        
        if (settingsDoc.exists()) {
          const data = settingsDoc.data();
          // Merge with defaults to ensure all fields exist
          setSettings({
            ...defaultSettings,
            ...data,
          });
        } else {
          // If no settings exist yet, use defaults
          setSettings(defaultSettings);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [user]);

  const saveSettings = async () => {
    if (!user?.id) return;

    try {
      setSaving(true);
      // Save settings to Firestore
      await setDoc(doc(db, 'settings', 'platform'), {
        ...settings,
        updatedAt: new Date(),
        updatedBy: user.id,
      });
      
      toast.success('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = <T extends keyof PlatformSettings, K extends keyof PlatformSettings[T]>(
    section: T, 
    field: K, 
    value: PlatformSettings[T][K]
  ) => {
    setSettings({
      ...settings,
      [section]: {
        ...settings[section],
        [field]: value,
      },
    });
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Platform Settings</h1>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Platform Settings</h1>
          <p className="text-muted-foreground">
            Configure platform settings and preferences
          </p>
        </div>
        <Button 
          onClick={saveSettings} 
          disabled={saving}
          className="w-full sm:w-auto flex items-center justify-center gap-2"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="overflow-x-auto pb-2">
          <TabsList className="grid min-w-[600px] w-full grid-cols-5">
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              <span className="hidden xs:inline">General</span>
            </TabsTrigger>
            <TabsTrigger value="branding" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              <span className="hidden xs:inline">Branding</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden xs:inline">Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden xs:inline">Security</span>
            </TabsTrigger>
            <TabsTrigger value="integrations" className="flex items-center gap-2">
              <FileCode className="h-4 w-4" />
              <span className="hidden xs:inline">Integrations</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>
                  Basic platform configuration
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 px-4 sm:px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="platformName">Platform Name</Label>
                  <Input 
                    id="platformName" 
                    value={settings.general.platformName}
                    onChange={(e) => updateSetting('general', 'platformName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tagline">Tagline</Label>
                  <Input 
                    id="tagline" 
                    value={settings.general.tagline}
                    onChange={(e) => updateSetting('general', 'tagline', e.target.value)}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input 
                    id="contactEmail" 
                    type="email"
                    value={settings.general.contactEmail}
                    onChange={(e) => updateSetting('general', 'contactEmail', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input 
                    id="supportEmail" 
                    type="email"
                    value={settings.general.supportEmail}
                    onChange={(e) => updateSetting('general', 'supportEmail', e.target.value)}
                  />
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                  <div className="space-y-0.5">
                    <Label>Maintenance Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      When enabled, the site will show a maintenance message to all users except admins
                    </p>
                  </div>
                  <Switch 
                    checked={settings.general.maintenanceMode}
                    onCheckedChange={(checked) => updateSetting('general', 'maintenanceMode', checked)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="maintenanceMessage">Maintenance Message</Label>
                  <Textarea 
                    id="maintenanceMessage" 
                    value={settings.general.maintenanceMessage}
                    onChange={(e) => updateSetting('general', 'maintenanceMessage', e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Branding Settings */}
        <TabsContent value="branding" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Branding</CardTitle>
              <CardDescription>
                Customize the appearance of your platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 px-4 sm:px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex gap-2">
                    <Input 
                      id="primaryColor" 
                      type="color"
                      value={settings.branding.primaryColor}
                      onChange={(e) => updateSetting('branding', 'primaryColor', e.target.value)}
                      className="w-12 p-1 h-10"
                    />
                    <Input 
                      value={settings.branding.primaryColor}
                      onChange={(e) => updateSetting('branding', 'primaryColor', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex gap-2">
                    <Input 
                      id="secondaryColor" 
                      type="color"
                      value={settings.branding.secondaryColor}
                      onChange={(e) => updateSetting('branding', 'secondaryColor', e.target.value)}
                      className="w-12 p-1 h-10"
                    />
                    <Input 
                      value={settings.branding.secondaryColor}
                      onChange={(e) => updateSetting('branding', 'secondaryColor', e.target.value)}
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input 
                    id="logoUrl" 
                    value={settings.branding.logoUrl}
                    onChange={(e) => updateSetting('branding', 'logoUrl', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Recommended size: 200x50px
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="faviconUrl">Favicon URL</Label>
                  <Input 
                    id="faviconUrl" 
                    value={settings.branding.faviconUrl}
                    onChange={(e) => updateSetting('branding', 'faviconUrl', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Recommended size: 32x32px
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="loginBackgroundUrl">Login Background URL</Label>
                  <Input 
                    id="loginBackgroundUrl" 
                    value={settings.branding.loginBackgroundUrl}
                    onChange={(e) => updateSetting('branding', 'loginBackgroundUrl', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    Recommended size: 1920x1080px
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                Configure email notifications and alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 px-4 sm:px-6">
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                  <div>
                    <Label className="text-base">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable or disable all email notifications
                    </p>
                  </div>
                  <Switch 
                    checked={settings.notifications.emailNotifications}
                    onCheckedChange={(checked) => updateSetting('notifications', 'emailNotifications', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Admin Notifications</h3>
                  
                  <div className="grid gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Label htmlFor="tutorApplications" className="flex items-center gap-2">
                        <span>Tutor Applications</span>
                      </Label>
                      <Switch 
                        id="tutorApplications" 
                        checked={settings.notifications.tutorApplications}
                        onCheckedChange={(checked) => updateSetting('notifications', 'tutorApplications', checked)}
                        disabled={!settings.notifications.emailNotifications}
                      />
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Label htmlFor="newStudentRegistration" className="flex items-center gap-2">
                        <span>New Student Registration</span>
                      </Label>
                      <Switch 
                        id="newStudentRegistration" 
                        checked={settings.notifications.newStudentRegistration}
                        onCheckedChange={(checked) => updateSetting('notifications', 'newStudentRegistration', checked)}
                        disabled={!settings.notifications.emailNotifications}
                      />
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Label htmlFor="coursePublished" className="flex items-center gap-2">
                        <span>Course Published</span>
                      </Label>
                      <Switch 
                        id="coursePublished" 
                        checked={settings.notifications.coursePublished}
                        onCheckedChange={(checked) => updateSetting('notifications', 'coursePublished', checked)}
                        disabled={!settings.notifications.emailNotifications}
                      />
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Label htmlFor="newPurchase" className="flex items-center gap-2">
                        <span>New Purchase</span>
                      </Label>
                      <Switch 
                        id="newPurchase" 
                        checked={settings.notifications.newPurchase}
                        onCheckedChange={(checked) => updateSetting('notifications', 'newPurchase', checked)}
                        disabled={!settings.notifications.emailNotifications}
                      />
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Label htmlFor="systemAlerts" className="flex items-center gap-2">
                        <span>System Alerts</span>
                      </Label>
                      <Switch 
                        id="systemAlerts" 
                        checked={settings.notifications.systemAlerts}
                        onCheckedChange={(checked) => updateSetting('notifications', 'systemAlerts', checked)}
                        disabled={!settings.notifications.emailNotifications}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Configure security settings and user access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 px-4 sm:px-6">
              <div className="space-y-6">
                <h3 className="text-sm font-medium">Password Requirements</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="passwordMinLength">Minimum Password Length</Label>
                    <Input 
                      id="passwordMinLength" 
                      type="number"
                      min={6}
                      max={16}
                      value={settings.security.passwordMinLength}
                      onChange={(e) => updateSetting('security', 'passwordMinLength', parseInt(e.target.value))}
                    />
                  </div>
                  
                  <div className="space-y-4 pt-0 md:pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Label htmlFor="requireSpecialChars">Require Special Characters</Label>
                      <Switch 
                        id="requireSpecialChars" 
                        checked={settings.security.requireSpecialChars}
                        onCheckedChange={(checked) => updateSetting('security', 'requireSpecialChars', checked)}
                      />
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <Label htmlFor="requireNumbers">Require Numbers</Label>
                      <Switch 
                        id="requireNumbers" 
                        checked={settings.security.requireNumbers}
                        onCheckedChange={(checked) => updateSetting('security', 'requireNumbers', checked)}
                      />
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-6">
                  <h3 className="text-sm font-medium">Authentication</h3>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div>
                      <Label htmlFor="twoFactorAuth">Two-Factor Authentication</Label>
                      <p className="text-sm text-muted-foreground">
                        Require 2FA for all admin accounts
                      </p>
                    </div>
                    <Switch 
                      id="twoFactorAuth" 
                      checked={settings.security.twoFactorAuth}
                      onCheckedChange={(checked) => updateSetting('security', 'twoFactorAuth', checked)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                      <Input 
                        id="sessionTimeout" 
                        type="number"
                        min={15}
                        max={1440}
                        value={settings.security.sessionTimeout}
                        onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
                      <Input 
                        id="maxLoginAttempts" 
                        type="number"
                        min={3}
                        max={10}
                        value={settings.security.maxLoginAttempts}
                        onChange={(e) => updateSetting('security', 'maxLoginAttempts', parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integration Settings */}
        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Integrations</CardTitle>
              <CardDescription>
                Connect with third-party services
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 px-4 sm:px-6">
              <div className="space-y-8">
                <div className="space-y-2">
                  <h3 className="text-base font-medium">Google Analytics</h3>
                  <div className="space-y-2">
                    <Label htmlFor="googleAnalyticsId">Tracking ID</Label>
                    <Input 
                      id="googleAnalyticsId" 
                      placeholder="UA-XXXXX-X or G-XXXXXXXX"
                      value={settings.integrations.googleAnalyticsId}
                      onChange={(e) => updateSetting('integrations', 'googleAnalyticsId', e.target.value)}
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="text-base font-medium">Stripe Payment Gateway</h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="stripePublishableKey">Publishable Key</Label>
                      <Input 
                        id="stripePublishableKey" 
                        placeholder="pk_test_..."
                        value={settings.integrations.stripePublishableKey}
                        onChange={(e) => updateSetting('integrations', 'stripePublishableKey', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stripeSecretKey">Secret Key</Label>
                      <Input 
                        id="stripeSecretKey" 
                        type="password"
                        placeholder="sk_test_..."
                        value={settings.integrations.stripeSecretKey}
                        onChange={(e) => updateSetting('integrations', 'stripeSecretKey', e.target.value)}
                      />
                      <p className="text-sm text-muted-foreground">
                        Note: Secret keys should be kept secure and not exposed in client-side code.
                      </p>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <h3 className="text-base font-medium">Google API</h3>
                  <div className="space-y-2">
                    <Label htmlFor="googleApiKey">API Key</Label>
                    <Input 
                      id="googleApiKey" 
                      placeholder="AIzaSyC..."
                      value={settings.integrations.googleApiKey}
                      onChange={(e) => updateSetting('integrations', 'googleApiKey', e.target.value)}
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="text-base font-medium">reCAPTCHA</h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="recaptchaSiteKey">Site Key</Label>
                      <Input 
                        id="recaptchaSiteKey" 
                        placeholder="6Lc..."
                        value={settings.integrations.recaptchaSiteKey}
                        onChange={(e) => updateSetting('integrations', 'recaptchaSiteKey', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="recaptchaSecretKey">Secret Key</Label>
                      <Input 
                        id="recaptchaSecretKey" 
                        type="password"
                        placeholder="6Lc..."
                        value={settings.integrations.recaptchaSecretKey}
                        onChange={(e) => updateSetting('integrations', 'recaptchaSecretKey', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
} 
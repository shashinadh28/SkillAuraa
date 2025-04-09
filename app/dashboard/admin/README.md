# Moonglade Learning Platform Admin Dashboard

This directory contains the administrative features of the Moonglade Learning Platform. These features are accessible only to users with admin privileges.

## Features Overview

### Admin Dashboard
- Main dashboard with statistics and quick access to administrative tools
- Overview of platform health and activity
- Navigation to all administrative features

### Tutor Management
- View and manage all tutors on the platform
- Approve or reject tutor applications
- View tutor details and credentials

### Tutor Performance Dashboard
- Monitor tutor performance metrics
- View ratings, student enrollments, completion rates, and feedback
- Analyze individual tutor performance and course success rates
- Identify top-performing tutors and those who may need support

### Course Approval System
- Review and manage course submissions from tutors
- Approve or reject courses before they go live
- Provide feedback to tutors about their course submissions
- Maintain quality control over platform content

### Announcements/Notifications System
- Create and manage platform-wide or role-specific announcements
- Schedule announcements for future dates
- Set priority levels for different types of notifications
- Target specific user groups (students, tutors, admins)
- Track and manage announcement expiration

### User Management
- Comprehensive view of all platform users
- Filter and sort users by various criteria
- Manage user accounts (activate, suspend, ban)
- Reset passwords and provide account support
- View user activity and course enrollments

### Content Moderation
- Monitor and manage user-generated content
- Review flagged comments, discussions, and reviews
- Approve or reject content based on platform guidelines
- Maintain a positive and safe learning environment

### Platform Settings
- Configure global platform settings
- Customize branding and appearance
- Manage notification preferences
- Configure security settings and requirements
- Integrate with third-party services

## Implementation Details

Each feature is implemented as a separate page within the admin dashboard, making use of React components, Firebase for data storage and retrieval, and various UI libraries for a cohesive and user-friendly experience.

### Data Management
- All admin features use Firestore for data persistence
- Real-time updates implemented using Firebase listeners where appropriate
- Batch operations used for multi-document updates to ensure data consistency
- Careful permission checking to ensure only admins can access sensitive operations

### Component Architecture
- Each admin feature is built using a modular component architecture
- Shared UI components used across features for consistency
- Context providers used for state management where appropriate
- Custom hooks encapsulate complex Firebase interactions

### UI/UX Considerations
- Consistent design language across all admin features
- Clear feedback for all user actions with toast notifications
- Confirmation dialogs for destructive actions
- Loading states and error handling for all async operations

## Recent Updates (July 2023)

### Collapsible Sidebar
- Added ability to collapse/expand the sidebar on desktop screens
- Toggle button in the top-right corner of the sidebar using ChevronsLeft/ChevronsRight icons
- Collapsed state shows only icons with width reduced to 80px for space efficiency
- Expanded state shows full labels and navigation text
- Separate states for mobile (mobileOpen) and desktop (desktopOpen) for independent control
- Tooltips in collapsed state for clarity when hovering over icons
- Smooth transitions with CSS animations between states
- Preserves navigation functionality in both states with optimized layouts

### Platform Settings Page
- Added comprehensive settings management system with tabbed interface
- Organized in five primary categories:
  1. **General Settings**: Platform name, tagline, contact information, maintenance mode
  2. **Branding**: Color schemes with color pickers, logo and favicon URLs, login background
  3. **Notifications**: Email notification preferences for different platform events
  4. **Security**: Password requirements, 2FA settings, session timeouts, login attempt limits
  5. **Integrations**: Third-party service connections (Google Analytics, Stripe, reCAPTCHA)
- Fully responsive design that automatically adapts to all device sizes:
  - Mobile-first approach with appropriate padding and spacing
  - Responsive font sizes and component dimensions
  - Stacked layouts on mobile, horizontal on desktop
  - Scrollable tab navigation on smaller screens
- Real-time changes with immediate visual feedback using optimistic UI updates
- Persistent settings stored in Firestore 'settings' collection
- Change history tracking for audit purposes
- Admin-only access with appropriate permissions validation

### Real Data Integration
- **User Management**: Now fetches real user data from Firestore database
  - Display of actual registered users with proper roles and statuses
  - Live data updates when suspending or banning users
  - Proper timestamp conversion for "Joined" and "Last active" dates
  - Efficient querying with appropriate indexing
  - Profile image generation based on user names
  - Detailed user filtering system by role, status, and search terms
  - Real-time status toggles that update Firestore documents

- **Content Moderation**: Implemented real data fetching from three collections
  - Comments collection: User feedback on course content
  - Discussions collection: Forum posts and replies
  - Reviews collection: Course ratings and reviews
  - Cross-references user and course data for complete context
  - Properly handles Firestore timestamps and data types
  - Enables real moderation actions that affect the database
  - Stores moderation history with moderator ID and timestamp
  - Provides reason field for rejected content with required validation

### Performance Optimizations
- Improved data fetching patterns to prevent infinite loops
  - Removed function references from dependency arrays
  - Implemented useRef tracking for one-time data fetching
  - Created reusable fetch functions outside useEffect for manual refreshes
- Added error boundaries to prevent cascading failures
- Implemented proper loading states with Skeleton components
- Optimized render cycles for complex data tables and grids
- Added pagination for large data sets to improve load times
- Implemented debounced search inputs to reduce database queries

## Future Enhancements

- Advanced analytics and reporting
- Automated content moderation using AI
- Custom notification templates
- Bulk user management operations
- Enhanced role-based permissions system

## Usage

These admin features are accessible through the sidebar navigation when logged in as an administrator. The sidebar can now be collapsed to provide more screen space while maintaining quick access to all features. Settings changes take effect immediately across the platform for all users. 
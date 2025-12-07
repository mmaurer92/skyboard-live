# Contributing to SkyBoard Live

Welcome! This document outlines how to contribute to SkyBoard Live, a React-based flight display application. We appreciate your interest in improving the project!

## Ways to Contribute

- 🐛 **Report bugs** - Help us identify and fix issues
- 💡 **Suggest features** - Share ideas for new functionality
- 🔧 **Write code** - Submit pull requests with bug fixes or enhancements
- 📝 **Improve documentation** - Help make our docs clearer and more complete
- 🎨 **Design improvements** - Suggest UI/UX enhancements

## Development Setup

### Prerequisites

- **Node.js 18+** - Required for running the development server
- **Git** - Version control
- **Code editor** - VS Code recommended (with TypeScript support)

### Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork**
   ```bash
   git clone https://github.com/your-username/skyboard-live.git
   cd skyboard-live
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Set up development environment**
   ```bash
   # Copy environment variables (optional)
   cp .env.example .env.local

   # Start development server
   npm run dev
   ```

5. **Open in browser** - Visit http://localhost:3000

## Development Workflow

### 1. Choose an Issue

- Check [GitHub Issues](../../issues) for open tasks
- Look for issues labeled `good first issue` if you're new
- Comment on issues to indicate you're working on them

### 2. Create a Feature Branch

```bash
# Create and switch to a descriptive branch
git checkout -b feature/add-airport-search
# or for bug fixes
git checkout -b bugfix/fix-loading-spinner
# or for documentation
git checkout -b docs/update-api-documentation
```

**Branch naming conventions:**
- `feature/` - New features or enhancements
- `bugfix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code restructuring
- `test/` - Test-related changes

### 3. Make Changes

Follow these coding guidelines:

#### Code Style

- **TypeScript**: Strict typing required, use interfaces for data structures
- **React**: Functional components with hooks preferred
- **Naming**: PascalCase for components, camelCase for variables/functions
- **Imports**: Keep imports organized (React first, then libraries, then components)
- **Comments**: Use JSDoc for complex functions, inline comments for clarity

#### Component Structure

```typescript
// Good: Well-structured component
interface FlightBoardProps {
  title: string;
  flights: FlightDisplayData[];
  loading: boolean;
}

export const FlightBoard: React.FC<FlightBoardProps> = ({ title, flights, loading }) => {
  // Component logic here
  return (
    // JSX here
  );
};
```

#### Code Standards

- Use meaningful variable and function names
- Keep functions small and focused on single responsibility
- Handle all possible error states
- Maintain existing theme color scheme
- Ensure responsive design works on mobile

### 4. Testing

#### Manual Testing

Before submitting, test your changes:

- **Functionality**: Does your feature work as expected?
- **UI/UX**: Looks good in both light and dark modes?
- **Responsive**: Works on mobile, tablet, and desktop?
- **Performance**: No noticeable performance degradation?

#### API Testing

Test with different scenarios:
- Valid airport codes (KSFO, KJFK, LHR, CDG)
- Invalid airport codes
- Network errors
- Empty results
- Both demo and live modes

#### Cross-Browser Testing

Test in:
- Chrome/Edge (primary support)
- Firefox (secondary support)
- Safari (mobile support)

### 5. Commit Your Changes

```bash
# Stage your changes
git add .

# Make meaningful commit messages
git commit -m "feat: Add airport search functionality

- Implement search dropdown with airport suggestions
- Add search input validation
- Include loading states for better UX

Closes #123"
```

**Commit Message Format:**
```
type(scope): Description of changes

- Bullet point details of what changed
- Another bullet point for larger changes

Closes/Fixes #issue-number
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code formatting
- `refactor` - Code restructuring
- `test` - Testing
- `chore` - Maintenance

### 6. Create Pull Request

1. **Push your branch**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create PR on GitHub**
   - Go to the repository on GitHub
   - Click "Compare & pull request"
   - Fill out the PR template with:
     - Clear title and description
     - Screenshots for UI changes
     - Testing instructions
     - Related issues

3. **PR Reviews**
   - Respond to reviewer feedback
   - Make requested changes
   - Keep your branch updated with main

## Code Guidelines

### TypeScript

- **Strict mode**: Enabled for type safety
- **Interface usage**: Define interfaces for all data structures
- **Type assertions**: Use sparingly, prefer proper typing
- **Generic types**: Use when creating reusable components

### React Best Practices

- **Keys**: Always provide unique keys for list items
- **Effects**: Clean up subscriptions and timers
- **Conditional rendering**: Use ternary operators or early returns
- **Performance**: Use `React.memo` for expensive components

### Styling Guidelines

- **Tailwind CSS**: Use utility classes, avoid custom CSS when possible
- **Theme colors**: Use the defined board color palette
- **Responsive**: Mobile-first approach with `sm:`, `md:`, `lg:` breakpoints
- **Dark mode**: Always test both light and dark themes

### API Integration

- **Error handling**: Graceful degradation on API failures
- **Loading states**: Show appropriate feedback during data fetching
- **Rate limiting**: Respect API limits in live mode
- **Proxy usage**: Understand proxy fallback strategy

## Documentation

### Updating Docs

- Keep README.md updated with new features
- Add JSDoc comments for functions and components
- Update API.md for external API changes
- Include setup instructions for new dependencies

### Issue Reporting

When reporting bugs, please include:

- Steps to reproduce
- Expected vs actual behavior
- Browser and OS information
- Screenshots if applicable
- Error messages or console output

### Feature Requests

For feature requests, consider:

- User story format: "As a [user], I want [feature] so that [benefit]"
- Mockups or wireframes if applicable
- Comparison to similar features in other apps

## Project Structure

```
skyboard-live/
├── components/           # React components
│   ├── Clock.tsx        # Real-time clock
│   ├── Controls.tsx     # Settings panel
│   └── FlightBoard.tsx  # Flight display table
├── services/            # External data & utilities
│   ├── api.ts          # Aviationstack integration
│   └── secrets.ts      # API keys
├── types.ts             # TypeScript definitions
├── App.tsx             # Main application
└── docs/               # Documentation (future)
```

## Getting Help

- **GitHub Discussions**: General questions and help
- **Issues**: Bug reports and feature requests
- **Pull Request Comments**: Code-specific questions

## Recognition

Contributors will be:
- Listed in repository contributors
- Mentioned in release notes for significant contributions
- Added to acknowledgments section if desired

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to SkyBoard Live! Your help makes this project better for everyone interested in flight information displays. ✈️

import { Sparkles, Lightbulb } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface AIAdvisorPanelProps {
  advice: string;
}

interface Section {
  title: string;
  content: string;
  isListSection?: boolean;
}

function parseAdvice(advice: string): Section[] {
  const sections: Section[] = [];
  
  if (!advice || advice.trim().length === 0) {
    return sections;
  }
  
  // Split by ** to isolate headers and content
  // Pattern: **Header:** Content **Header:** Content
  const parts = advice.split(/\*\*/).filter(part => part.trim());
  
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    
    // Check if this part ends with a colon (indicating it's a header)
    if (part.endsWith(':')) {
      const title = part.replace(/:$/, '').trim();
      
      // Get the content - it's everything until the next header
      let content = '';
      
      // Collect content from remaining parts until we hit another header (ending with :)
      let j = i + 1;
      const contentParts: string[] = [];
      
      while (j < parts.length) {
        const nextPart = parts[j].trim();
        
        // Check if next part is a header (ends with :)
        if (nextPart.endsWith(':') && j > i + 1) {
          // This is the start of the next section
          break;
        }
        
        contentParts.push(nextPart);
        j++;
      }
      
      content = contentParts.join(' ').trim();
      
      // Determine if this should be a list section
      const isListSection = ['spending advice', 'savings advice', 'risk assessment', 'investment suggestion'].some(
        section => title.toLowerCase().includes(section)
      );
      
      if (content) {
        sections.push({ title, content, isListSection });
      }
      
      // Update loop counter to skip processed parts
      i = j - 1;
    }
  }
  
  return sections;
}

function formatContent(content: string, isListSection: boolean): React.ReactNode {
  if (!isListSection) {
    return <p style={{ margin: 0, lineHeight: 1.75 }}>{content}</p>;
  }
  
  // Split content into sentences and format as bullet points
  const sentences = content.split(/(?<=[.!?])\s+/).filter(s => s.trim());
  
  return (
    <ul style={{ marginBottom: 0, paddingLeft: '1.5rem', lineHeight: 1.75 }}>
      {sentences.map((sentence, idx) => (
        <li key={idx} style={{ marginBottom: '0.5rem' }}>
          {sentence.trim()}
        </li>
      ))}
    </ul>
  );
}

export function AIAdvisorPanel({ advice }: AIAdvisorPanelProps) {
  const { isDark } = useTheme();
  const sections = parseAdvice(advice);
  
  // Fallback to simple paragraph if no sections found
  if (sections.length === 0) {
    return (
      <div className="card border-0 shadow-sm" style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px', border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
        <div className="card-body">
          <div className="d-flex align-items-center justify-content-between mb-4 gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '52px', height: '52px', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.18), rgba(139, 92, 246, 0.18))' }}>
                <Sparkles size={24} style={{ color: 'rgb(59, 130, 246)' }} />
              </div>
              <div>
                <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
                  AI Advisor
                </p>
                <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
                  Personalized Recommendations
                </h5>
              </div>
            </div>
            <Lightbulb size={28} style={{ color: 'rgb(59, 130, 246)' }} />
          </div>

          <div className="rounded-4 p-4" style={{ background: isDark ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.7))' : 'linear-gradient(180deg, rgba(236, 246, 255, 0.95), rgba(219, 234, 254, 0.7))' }}>
            <p className="mb-0" style={{ color: isDark ? '#e2e8f0' : '#1e293b', lineHeight: 1.75 }}>
              {advice}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm" style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px', border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
      <div className="card-body">
        <div className="d-flex align-items-center justify-content-between mb-4 gap-3">
          <div className="d-flex align-items-center gap-3">
            <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '52px', height: '52px', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.18), rgba(139, 92, 246, 0.18))' }}>
              <Sparkles size={24} style={{ color: 'rgb(59, 130, 246)' }} />
            </div>
            <div>
              <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
                AI Advisor
              </p>
              <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
                Personalized Recommendations
              </h5>
            </div>
          </div>
          <Lightbulb size={28} style={{ color: 'rgb(59, 130, 246)' }} />
        </div>

        <div className="rounded-4 p-4" style={{ background: isDark ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.95), rgba(15, 23, 42, 0.7))' : 'linear-gradient(180deg, rgba(236, 246, 255, 0.95), rgba(219, 234, 254, 0.7))' }}>
          <div style={{ color: isDark ? '#e2e8f0' : '#1e293b' }}>
            {sections.map((section, idx) => (
              <div key={idx} style={{ marginBottom: idx < sections.length - 1 ? '1.5rem' : 0 }}>
                <h6 className="fw-semibold mb-2" style={{ color: 'rgb(59, 130, 246)', fontSize: '1rem' }}>
                  {section.title}
                </h6>
                <div style={{ marginLeft: '0rem' }}>
                  {formatContent(section.content, section.isListSection || false)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

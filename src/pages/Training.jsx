import { BookOpen, Clock, PlayCircle } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';

const Training = () => {
    const courses = [
        { id: 1, title: 'Security Awareness 2026', progress: 100, status: 'Completed', thumbnail: 'bg-red-500' },
        { id: 2, title: 'Advanced React Patterns', progress: 45, status: 'In Progress', thumbnail: 'bg-cyan-500' },
        { id: 3, title: 'Effective Leadership', progress: 0, status: 'Not Started', thumbnail: 'bg-purple-500' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Learning & Development</h1>
                <p className="text-slate-500">My courses and certifications</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(course => (
                    <Card key={course.id} className="overflow-hidden">
                        <div className={`h-32 ${course.thumbnail} relative`}>
                            <div className="absolute inset-0 bg-black/20" />
                            <div className="absolute bottom-4 left-4 text-white">
                                <span className="text-xs font-bold uppercase tracking-wider bg-black/40 px-2 py-1 rounded">Course</span>
                            </div>
                        </div>
                        <CardContent className="p-5">
                            <h3 className="font-bold text-slate-800 mb-2">{course.title}</h3>

                            <div className="flex items-center text-xs text-slate-500 mb-4 space-x-4">
                                <span className="flex items-center"><Clock size={14} className="mr-1" /> 2h 30m</span>
                                <span className="flex items-center"><BookOpen size={14} className="mr-1" /> 5 Modules</span>
                            </div>

                            <div className="w-full bg-slate-100 rounded-full h-1.5 mb-4">
                                <div
                                    className={`h-1.5 rounded-full ${course.status === 'Completed' ? 'bg-green-500' : 'bg-blue-600'}`}
                                    style={{ width: `${course.progress}%` }}
                                />
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-xs font-medium text-slate-600">{course.progress}% Complete</span>
                                <Button size="sm" variant={course.status === 'Completed' ? 'secondary' : 'primary'}>
                                    {course.status === 'Completed' ? 'Review' : 'Continue'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default Training;

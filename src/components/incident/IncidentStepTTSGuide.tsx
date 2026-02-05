 import { useState, useCallback, useRef, useEffect } from "react";
 import { Button } from "@/components/ui/button";
 import { Volume2, VolumeX, Pause, Play, Loader2 } from "lucide-react";
 import { toast } from "sonner";
 import { createNaturalUtterance, waitForVoices } from "@/lib/speechUtils";
 
 const STEP_TTS_CONTENT: Record<number, { title: string; content: string }> = {
   1: {
     title: "Step 1: Ensure Safety First",
     content: `Step one focuses on immediate safety. Your first priority is always protecting the individual and others from harm.
 
 Check that the individual is removed from immediate danger. If they're injured, provide first aid or call 911 if it's an emergency. Make sure other individuals in the area are also safe and supervised.
 
 Don't rush to document yet. Safety comes first, then notification, then paperwork. A safe scene is the foundation of good incident response.
 
 Complete each checklist item before moving to step two. Mark 'Individual removed from danger,' 'Medical attention provided if needed,' 'Others are safe,' and 'Staff maintains supervision.'`
   },
   2: {
     title: "Step 2: Notify Authorities",
     content: `Step two is notification. Once the scene is safe, you must notify your supervisor immediately, even before completing documentation.
 
 For emergencies, call 911 first. Then contact your immediate supervisor by phone. Don't wait until you have all the details. Say something like: 'I need to report an incident. The individual is safe but I need guidance.'
 
 For MUI categories, contact your County Board MUI hotline. Enter the phone number in the field provided. Document the exact time of each call you make.
 
 Remember: verbal notification must happen right away. Written reports come after you've made these critical calls.`
   },
   3: {
     title: "Step 3: Preserve Evidence",
     content: `Step three is evidence preservation. Do not clean, move, or alter the scene until investigators give permission.
 
 Take photos if appropriate and if your agency policy allows. Secure any physical evidence like medication bottles, torn clothing, or damaged equipment. Note the exact positions of objects and people.
 
 Collect witness information immediately. Memories fade quickly. Write down everyone who saw what happened, including their contact information. Don't interview them in detail; that's for investigators. Just get names and how to reach them.
 
 Document the scene as it is, not as it should have been. Accuracy protects everyone.`
   },
   4: {
     title: "Step 4: Report to County Board",
     content: `Step four is the formal MUI report to your County Board. This is where you document all the details.
 
 Enter the exact date and time of the incident. Be precise: 2:30 PM, not 'afternoon.' List all locations where the incident occurred or unfolded.
 
 List every individual involved with their full name and date of birth. In the description field, provide a factual, objective account. Write what you saw and heard, not your interpretation. Use direct quotes when possible.
 
 Remember your deadlines: 24 hours for critical incidents like death, abuse, or exploitation. Three business days for standard categories. The timer in the workflow shows your remaining time.`
   },
   5: {
     title: "Step 5: Internal Documentation",
     content: `Step five covers internal agency documentation. This is separate from the County Board report but equally important.
 
 List all staff members involved, including those who witnessed the incident, provided care, or were on duty. Use full names and employee IDs.
 
 Document the immediate actions taken: first aid, phone calls, comfort measures, transportation, and any protocol changes. Be specific about who did what and when.
 
 Complete your agency's incident report form. Attach any photos or evidence. Get your supervisor's signature. If the incident involves personnel issues, make sure a copy goes to HR and the appropriate personnel file.`
   },
   6: {
     title: "Step 6: Follow-Up Actions",
     content: `Step six completes the workflow with follow-up actions. Incidents don't end with the report; they require ongoing attention.
 
 Review the individual's ISP. Does it need updating based on what happened? New safeguards or supports may be necessary.
 
 Implement any additional protections: supervision changes, environmental modifications, communication tools, or medical appointments.
 
 Schedule staff training or retraining if the incident revealed a knowledge gap. Document all corrective actions in writing.
 
 Set a reminder to follow up on the investigation. County Board investigations can take weeks. You'll need to respond to their findings and implement any required changes.
 
 Congratulations on completing the workflow. Your thorough documentation protects the individual and supports a fair investigation.`
   }
 };
 
 interface IncidentStepTTSGuideProps {
   step: number;
 }
 
 export function IncidentStepTTSGuide({ step }: IncidentStepTTSGuideProps) {
   const [isPlaying, setIsPlaying] = useState(false);
   const [isPaused, setIsPaused] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
   const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
 
   const content = STEP_TTS_CONTENT[step];
 
   const speak = useCallback(async () => {
     if (!window.speechSynthesis || !content) {
       toast.error("Text-to-speech is not supported");
       return;
     }
 
     // If playing, pause
     if (isPlaying && !isPaused) {
       window.speechSynthesis.pause();
       setIsPaused(true);
       return;
     }
 
     // If paused, resume
     if (isPaused) {
       window.speechSynthesis.resume();
       setIsPaused(false);
       return;
     }
 
     // Start new playback
     setIsLoading(true);
     window.speechSynthesis.cancel();
 
     await waitForVoices();
 
     const utterance = createNaturalUtterance(content.content.trim());
     utteranceRef.current = utterance;
 
     utterance.onstart = () => {
       setIsLoading(false);
       setIsPlaying(true);
       setIsPaused(false);
     };
 
     utterance.onend = () => {
       setIsPlaying(false);
       setIsPaused(false);
     };
 
     utterance.onerror = () => {
       setIsLoading(false);
       setIsPlaying(false);
       setIsPaused(false);
       toast.error("Failed to play audio");
     };
 
     window.speechSynthesis.speak(utterance);
   }, [content, isPlaying, isPaused]);
 
   const stop = useCallback(() => {
     window.speechSynthesis.cancel();
     setIsPlaying(false);
     setIsPaused(false);
   }, []);
 
   // Stop on step change or unmount
   useEffect(() => {
     return () => {
       window.speechSynthesis.cancel();
     };
   }, [step]);
 
   if (!content) return null;
 
   return (
     <div className="flex items-center gap-2">
       {isLoading ? (
         <Button variant="ghost" size="sm" disabled className="h-8 gap-1.5 text-xs">
           <Loader2 className="h-3.5 w-3.5 animate-spin" />
           <span className="hidden sm:inline">Loading...</span>
         </Button>
       ) : isPlaying || isPaused ? (
         <>
           <Button
             variant="ghost"
             size="sm"
             onClick={speak}
             className="h-8 gap-1.5 text-xs"
           >
             {isPaused ? (
               <>
                 <Play className="h-3.5 w-3.5" />
                 <span className="hidden sm:inline">Resume</span>
               </>
             ) : (
               <>
                 <Pause className="h-3.5 w-3.5" />
                 <span className="hidden sm:inline">Pause</span>
               </>
             )}
           </Button>
           <Button
             variant="ghost"
             size="icon"
             onClick={stop}
             className="h-8 w-8 text-destructive hover:text-destructive"
           >
             <VolumeX className="h-3.5 w-3.5" />
           </Button>
         </>
       ) : (
         <Button
           variant="ghost"
           size="sm"
           onClick={speak}
           className="h-8 gap-1.5 text-xs"
         >
           <Volume2 className="h-3.5 w-3.5" />
           <span className="hidden sm:inline">Listen</span>
         </Button>
       )}
     </div>
   );
 }
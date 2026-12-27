import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"

export default function Example() {
  return (
    <Tabs defaultValue="one">
      <TabsList aria-label="Views">
        <TabsTab value="one">Overview</TabsTab>
        <TabsTab value="two">Activity</TabsTab>
        <TabsTab value="three" disabled>Billing</TabsTab>
        <TabsTab value="four">Settings</TabsTab>
      </TabsList>
      <TabsPanel value="one">What there is to see.</TabsPanel>
      <TabsPanel value="two">What happened lately.</TabsPanel>
      <TabsPanel value="four">What can be changed.</TabsPanel>
    </Tabs>
  )
}

import { Link, createFileRoute } from "@tanstack/react-router"
import { usePreference } from "@ui-sdk/react/preferences"
import { useState, type ReactNode } from "react"
import { Alert } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger, confirm } from "@/components/ui/dialog"
import { EmptyState } from "@/components/ui/empty-state"
import { Field } from "@/components/ui/field"
import { Col, Row, Spacer } from "@/components/ui/layout"
import { Menu, MenuContent, MenuContextTrigger, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Progress } from "@/components/ui/progress"
import { Radio, RadioGroup } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { TextField } from "@/components/ui/text-field"
import { Title } from "@/components/ui/title"
import { toast } from "@/components/ui/toaster"
import { theme } from "../theme"

export const Route = createFileRoute("/")({ component: Gallery })

const variants = ["primary", "outline", "ghost", "destructive"] as const
const long = "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft"
const name = (s: string) => s[0].toUpperCase() + s.slice(1)

function Gallery() {
  return (
    <main className="gallery">
      <Row gap={4} align="center" wrap>
        <Title>MarrowKit</Title>
        <Spacer />
        <Themes />
      </Row>
      <Buttons />
      <Choices />
      <Fields />
      <Readings />
      <Alerts />
      <TabsSection />
      <Overlays />
      <Layout />
      <Edges />
    </main>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <Col gap={4}>
        <h2 className="mk heading">{title}</h2>
        {children}
      </Col>
    </section>
  )
}

function Themes() {
  const { value } = usePreference(theme)
  return (
    <Row fill={false} gap={1}>
      {theme.values.map((v) => (
        <Button key={v} size="sm" variant={v === value ? "outline" : "ghost"} aria-pressed={v === value} onClick={() => theme.set(v)}>{name(v)}</Button>
      ))}
    </Row>
  )
}

function Buttons() {
  const [saves, setSaves] = useState(0)
  return (
    <Section title="Buttons">
      <Row gap={2} align="center" wrap>
        {variants.map((v) => <Button key={v} variant={v} onClick={() => setSaves(saves + 1)}>{name(v)}</Button>)}
        <output aria-label="Presses">{saves}</output>
      </Row>
      <Row gap={2} align="center" wrap>
        {variants.map((v) => <Button key={v} variant={v} disabled>{name(v)}</Button>)}
      </Row>
      <Row gap={2} align="center" wrap>
        {variants.map((v) => <Button key={v} variant={v} size="sm"><span className="mark-plus" />{name(v)}</Button>)}
      </Row>
      <Row gap={2} align="center" wrap>
        {variants.map((v) => <Button key={v} variant={v} size="icon" aria-label={`Add, ${v}`}><span className="mark-plus" /></Button>)}
        {variants.map((v) => <Button key={v} variant={v} size="icon-sm" aria-label={`Close, ${v}`}><span className="mark-x" /></Button>)}
      </Row>
      <Row gap={2} align="center" wrap>
        <Button variant="outline" onClick={() => new Promise((done) => setTimeout(done, 600))}>Save slowly</Button>
        <Button variant="outline" render={<Link to="/" hash="edges" />}>A link</Button>
        <Button variant="ghost" size="sm" disabled render={<Link to="/" hash="edges" />}>No link</Button>
      </Row>
    </Section>
  )
}

function Choices() {
  const [size, setSize] = useState("medium")
  return (
    <Section title="Checkbox, switch and radio group">
      <Row gap={4} align="center" wrap>
        <Checkbox defaultChecked>Checked</Checkbox>
        <Checkbox>Unchecked</Checkbox>
        <Checkbox checked="indeterminate">Some</Checkbox>
        <Checkbox defaultChecked disabled>Checked, off</Checkbox>
        <Checkbox disabled>Unchecked, off</Checkbox>
      </Row>
      <Row gap={4} align="center" wrap>
        <Switch defaultChecked>On</Switch>
        <Switch>Off</Switch>
        <Switch defaultChecked disabled>On, disabled</Switch>
        <Switch disabled>Off, disabled</Switch>
      </Row>
      <Row gap={8} wrap>
        <Col fill={false}>
          <RadioGroup aria-label="Size" value={size} onValueChange={(v) => v && setSize(v)}>
            <Radio value="small">Small</Radio>
            <Radio value="medium">Medium</Radio>
            <Radio value="large">Large</Radio>
          </RadioGroup>
        </Col>
        <Col fill={false}>
          <RadioGroup aria-label="Size, off" defaultValue="medium" disabled>
            <Radio value="small">Small, off</Radio>
            <Radio value="medium">Medium, off</Radio>
          </RadioGroup>
        </Col>
      </Row>
    </Section>
  )
}

function Fields() {
  const [items, setItems] = useState<string[]>([])
  const [item, setItem] = useState("")
  return (
    <Section title="Fields">
      <div className="narrow">
        <Col gap={4}>
          <Field label="Name" hint="As on your card"><TextField placeholder="Name" /></Field>
          <Field label="City" hint="Where you live" error="A city is needed"><TextField /></Field>
          <TextField aria-label="New item" placeholder="Enter adds it" value={item} onValueChange={setItem} onEnter={() => { setItems([...items, item]); setItem("") }} />
          <output aria-label="Items">{items.join(", ")}</output>
          <TextField aria-label="Search" variant="filled" defaultValue="Something" clearLabel="Clear" />
          <TextField aria-label="Off" placeholder="Disabled" disabled />
          <TextField aria-label="Named large" variant="title" defaultValue="Untitled" />
        </Col>
      </div>
    </Section>
  )
}

function Readings() {
  return (
    <Section title="Progress, badges, rule and empty state">
      <div className="narrow">
        <Col gap={4}>
          <Progress aria-label="Uploading" value={0.4} />
          <Progress aria-label="Just begun" value={0} />
          <Progress aria-label="Done" value={1} />
          <Progress aria-label="Working" value={null} />
        </Col>
      </div>
      <Row gap={2} align="center" wrap>
        <Badge>Plain</Badge>
        <Badge variant="done">Done</Badge>
        <Badge variant="failed">Failed</Badge>
        <Badge variant="strong">Strong</Badge>
      </Row>
      <hr className="mk-rule" />
      <EmptyState mark={<span className="mark-folder" />} title="Nothing here" action={<Button variant="outline">Add one</Button>}>An empty state says what would be here.</EmptyState>
    </Section>
  )
}

function Alerts() {
  return (
    <Section title="Alerts">
      <Alert title="A new version is ready">It is used from the next start.</Alert>
      <Alert variant="destructive" title="The file could not be saved" actions={<><Button variant="outline" size="sm">Try again</Button><Button variant="ghost" size="sm">Dismiss</Button></>}>{"write: no space left on device\n/var/data/notes.txt"}</Alert>
    </Section>
  )
}

function TabsSection() {
  return (
    <Section title="Tabs">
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
    </Section>
  )
}

function Overlays() {
  const [last, setLast] = useState("nothing yet")
  // Not returned to the button, which would show itself at work while the question is open.
  async function ask() {
    setLast((await confirm({ title: "Delete the note?", text: "It cannot be brought back.", yes: "Delete", destructive: true })) ? "deleted" : "kept")
  }
  return (
    <Section title="Menu, dialog and toast">
      <Row gap={2} align="center" wrap>
        <Menu>
          <MenuTrigger render={<Button variant="outline" />}>Menu</MenuTrigger>
          <MenuContent>
            <MenuItem shortcut="mod+shift+e" onSelect={() => setLast("Edit")}>Edit</MenuItem>
            <MenuItem onSelect={() => setLast("Duplicate")}>Duplicate</MenuItem>
            <MenuItem disabled>Move</MenuItem>
            <MenuSeparator />
            <MenuGroup>
              <MenuGroupLabel>For good</MenuGroupLabel>
              <MenuItem destructive onSelect={() => setLast("Delete")}>Delete</MenuItem>
            </MenuGroup>
          </MenuContent>
        </Menu>
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Dialog</DialogTrigger>
          <DialogContent title="Rename the note" description="Its links keep working.">
            <TextField aria-label="New name" defaultValue="Groceries" />
            <DialogActions>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Rename</DialogClose>
            </DialogActions>
          </DialogContent>
        </Dialog>
        <Button variant="destructive" onClick={() => void ask()}>Ask first</Button>
        <Button variant="outline" onClick={() => toast("Saved", { description: "A moment ago" })}>Toast</Button>
        <Button variant="outline" onClick={() => toast.success("Sent")}>Success</Button>
        <Button variant="outline" onClick={() => toast.error("Not sent", { description: "The network is away.", action: { label: "Retry", onAction: () => setLast("retried") } })}>Error</Button>
        <output aria-label="Last">{last}</output>
      </Row>
      <Menu>
        <MenuContextTrigger tabIndex={0} aria-label="Right-click here" className="mk area">Right-click here</MenuContextTrigger>
        <MenuContent>
          <MenuItem onSelect={() => setLast("Copy")}>Copy</MenuItem>
          <MenuItem onSelect={() => setLast("Paste")}>Paste</MenuItem>
        </MenuContent>
      </Menu>
    </Section>
  )
}

function Layout() {
  return (
    <Section title="Rows and columns">
      <Col as="ul" gap={1}>
        {["Milk", "Bread"].map((t) => (
          <Row as="li" key={t} gap={2} align="center">
            <Checkbox>{t}</Checkbox>
            <Spacer />
            <Button variant="ghost" size="sm" aria-label={`Open ${t}`}>Open</Button>
          </Row>
        ))}
      </Col>
    </Section>
  )
}

function Edges() {
  return (
    <Section title="Long words, nothing, right to left and another theme">
      <div className="narrow" id="edges">
        <Col gap={4}>
          <Button variant="outline">{long}</Button>
          <Checkbox>{long}</Checkbox>
          <Switch defaultChecked>{long}</Switch>
          <RadioGroup aria-label="Long"><Radio value="long">{long}</Radio></RadioGroup>
          <Field label={long} hint={long}><TextField placeholder={long} /></Field>
          <Badge>{long}</Badge>
          <Alert title={long}>{long}</Alert>
          <Row gap={2} align="center"><Badge>{""}</Badge><Checkbox aria-label="No words" /><Switch aria-label="No words" /></Row>
        </Col>
      </div>
      <div dir="rtl" className="narrow">
        <Col gap={4}>
          <Row gap={2} align="center"><Button><span className="mark-plus" />שמירה</Button><Badge variant="done">בוצע</Badge></Row>
          <Checkbox defaultChecked>מסומן</Checkbox>
          <Switch defaultChecked>פועל</Switch>
          <Field label="שם" hint="כמו בכרטיס"><TextField placeholder="שם" /></Field>
          <Progress aria-label="העלאה" value={0.4} />
          <Tabs defaultValue="a"><TabsList aria-label="תצוגות"><TabsTab value="a">סקירה</TabsTab><TabsTab value="b">פעילות</TabsTab></TabsList></Tabs>
        </Col>
      </div>
      <Row gap={4} wrap>
        {(["light", "dark"] as const).map((t) => (
          <div key={t} data-theme={t} className="mk-page patch">
            <Row gap={2} align="center"><Button>{name(t)}</Button><Button variant="outline">Outline</Button><Checkbox defaultChecked>Checked</Checkbox></Row>
          </div>
        ))}
      </Row>
    </Section>
  )
}
